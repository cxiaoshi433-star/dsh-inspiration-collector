import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { extractionPrompt, failureMessage, maxAuxiliaryKeywords, parseExtraction } from '../extraction.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8');

let registration;
const sandbox = {
  window: { __ModuleLoader__: { load(definition) { registration = definition; } } },
  console,
  btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
  Date,
  AbortController,
  setTimeout,
  clearTimeout,
};
vm.runInNewContext(source, sandbox, { filename: 'client.js' });
assert.ok(registration, 'client module registers with the module loader');
assert.equal(registration.id, 'dsh-inspiration-collector');

const fakeReact = {
  createElement() { return null; },
  useCallback(fn) { return fn; },
  useEffect() {},
  useMemo(fn) { return fn(); },
  useRef(value) { return { current: value }; },
  useState(value) { return [value, () => {}]; },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot(); },
};
const plugin = registration.factory((name) => {
  if (name === 'react') return fakeReact;
  throw new Error('unexpected client module: ' + name);
});
assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale', 'remote']);
const T = plugin.__testing;
assert.ok(T);

function makeStorage() {
  const map = new Map();
  return {
    map,
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
  };
}

const legacyNotes = [
  { id: 'legacy-a', text: '  旧灵感 A：把咖啡的香气写下来。  ', tags: ['a'], accent: 0, starred: false, createdAt: 1793699321666, updatedAt: 1793699321666 },
  { id: 'legacy-b', text: '旧灵感 B：副歌前留一拍空白。', tags: [], accent: 4, starred: false, createdAt: 1793699384170, updatedAt: 1793699384170 },
];
const legacyRaw = JSON.stringify({ app: 'dsh-inspiration-wall', version: 1, updatedAt: 1793699384170, notes: legacyNotes });
const NOW = 1793700000000;
let clock = NOW;

// First open: import the two old notes, keep their timestamps, and leave the source key alone.
const storage = makeStorage();
storage.setItem(T.LEGACY_KEY, legacyRaw);
const store = T.createStore(storage, () => clock);
let snap = store.getSnapshot();
assert.equal(snap.error, null);
assert.equal(snap.state.notes.length, 2);
assert.deepEqual(Array.from(snap.state.notes, (note) => note.id), ['legacy-b', 'legacy-a']);
assert.equal(snap.state.notes[0].createdAt, 1793699384170);
assert.equal(snap.state.notes[1].createdAt, 1793699321666);
assert.equal(snap.state.notes[0].updatedAt, 1793699384170);
assert.equal(snap.state.version, 2);
assert.equal(snap.state.autoExtract, true);
assert.equal(snap.state.notes[0].keywordsState, 'idle');
assert.deepEqual(Array.from(snap.state.notes[0].keywords), []);
assert.equal(snap.state.notes[1].text, '旧灵感 A：把咖啡的香气写下来。');
assert.equal(store.consumeMigrationCount(), 2);
assert.equal(store.consumeMigrationCount(), 0);
assert.equal(storage.getItem(T.LEGACY_KEY), legacyRaw, 'legacy storage is untouched');
assert.equal(storage.getItem(T.LEGACY_BACKUP_KEY), legacyRaw, 'raw legacy JSON is backed up');

// Reload: idempotent migration.
const reloaded = T.createStore(storage, () => clock);
assert.equal(reloaded.getSnapshot().state.notes.length, 2);
assert.equal(reloaded.consumeMigrationCount(), 0);

// Add, edit, delete, search and date filter.
clock = NOW + 50;
assert.equal(store.add('  新的灵感：先把旋律哼出来  ').ok, true);
snap = store.getSnapshot();
assert.equal(snap.state.notes.length, 3);
assert.equal(snap.state.notes[0].text, '新的灵感：先把旋律哼出来');
assert.equal(snap.state.notes[0].createdAt, NOW + 50);
assert.equal(T.filterNotes(snap.state.notes, '旋律', '').length, 1);
assert.equal(T.filterNotes(snap.state.notes, '咖啡', '').length, 1);
assert.equal(T.filterNotes(snap.state.notes, '旧灵感', T.localDateKey(1793699384170)).length, 2);
assert.equal(store.update(snap.state.notes[0].id, '修改后的灵感', NOW + 100).ok, true);
snap = store.getSnapshot();
assert.equal(snap.state.notes[0].text, '修改后的灵感');
assert.equal(snap.state.notes[0].createdAt, NOW + 50);
assert.equal(snap.state.notes[0].updatedAt, NOW + 100);
assert.equal(store.add('   ').ok, false);
assert.equal(store.update(snap.state.notes[0].id, '   ').ok, false);

// Export + import into an empty store; re-import is a no-op.
const exported = store.exportJson();
assert.equal(exported.ok, true);
const parsed = JSON.parse(exported.json);
assert.equal(parsed.app, 'dsh-inspiration-collector');
assert.equal(parsed.version, 2);
assert.equal(parsed.autoExtract, true);
assert.equal(parsed.notes.length, 3);
const otherStorage = makeStorage();
const other = T.createStore(otherStorage, () => clock);
const imported = other.importJson(exported.json);
assert.equal(imported.ok, true);
assert.equal(imported.count, 3);
assert.equal(imported.added, 3);
assert.equal(imported.updated, 0);
assert.equal(imported.conflicts, 0);
assert.equal(other.getSnapshot().state.notes.length, 3);
const reimport = other.importJson(exported.json);
assert.equal(reimport.ok, true);
assert.equal(reimport.count, 0);
assert.equal(reimport.conflicts, 0);
assert.equal(other.importJson('not json').ok, false);
assert.equal(other.importJson('{"notes":[{"id":"x","text":"x"}]}').ok, false);
assert.equal(other.importJson(JSON.stringify({ app: 'unrelated', notes: legacyNotes })).ok, false);

// Imported same-id edits replace an older copy; an equal-timestamp conflict keeps the local copy.
const first = parsed.notes.find((note) => note.id === parsed.notes[0].id);
const newer = { ...first, text: '来自备份的较新正文', updatedAt: first.updatedAt + 500 };
const updatedImport = other.importJson(JSON.stringify({ app: 'dsh-inspiration-collector', version: 1, notes: [newer] }));
assert.equal(updatedImport.ok, true);
assert.equal(updatedImport.updated, 1);
assert.equal(other.getSnapshot().state.notes.find((note) => note.id === newer.id).text, '来自备份的较新正文');
const conflicting = { ...newer, text: '同一时间的另一份正文' };
const conflictImport = other.importJson(JSON.stringify({ app: 'dsh-inspiration-collector', version: 1, notes: [conflicting] }));
assert.equal(conflictImport.ok, true);
assert.equal(conflictImport.count, 0);
assert.equal(conflictImport.conflicts, 1);
assert.equal(other.getSnapshot().state.notes.find((note) => note.id === newer.id).text, '来自备份的较新正文');

// A timestamp outside JavaScript's Date range is invalid input, not a poison pill for the page.
const huge = other.importJson(JSON.stringify({
  app: 'dsh-inspiration-collector', version: 1,
  notes: [{ id: 'out-of-range', text: 'bad date', createdAt: 1e18, updatedAt: 1e18 }],
}));
assert.equal(huge.ok, true);
assert.equal(huge.count, 0);
assert.equal(other.getSnapshot().state.notes.some((note) => note.id === 'out-of-range'), false);
assert.equal(T.normalizeNote({ id: 'out-of-range', text: 'x', createdAt: 1e18, updatedAt: 1e18 }), null);

// Deleting an imported legacy note is permanent: the old key must not resurrect it.
const migratedToDelete = snap.state.notes.find((note) => note.id === 'legacy-a');
assert.ok(migratedToDelete);
assert.equal(store.remove(migratedToDelete.id).ok, true);
const afterDelete = T.createStore(storage, () => clock);
assert.equal(afterDelete.getSnapshot().state.notes.some((note) => note.id === 'legacy-a'), false);

// The canonical transcription wire format is 16 kHz mono PCM16 WAV.
const wav = T.encodeWave(new Float32Array([0, 0.5, -0.5, 1, -1, 2, -2]));
assert.equal(wav.byteLength, 44 + 7 * 2);
const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
assert.equal(view.getUint16(20, true), 1, 'PCM format');
assert.equal(view.getUint16(22, true), 1, 'mono');
assert.equal(view.getUint32(24, true), 16000, 'sample rate');
assert.equal(view.getUint32(40, true), 14, 'PCM data length');
assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((i) => view.getInt16(44 + i * 2, true)), [0, 16384, -16384, 32767, -32768, 32767, -32768]);
const b64 = T.audioBase64(wav);
assert.equal(Buffer.from(b64, 'base64').equals(Buffer.from(wav)), true);
assert.equal(T.formatMessage('已记下 {count} 条', { count: 2 }), '已记下 2 条');

// Provider selection is local-only: never silently fall back to a cloud provider.
const providers = [
  { id: 'deepseek-asr', location: 'cloud', preparation: { phase: 'ready' } },
  { id: 'sensevoice-local', location: 'host-local', preparation: { phase: 'ready' } },
];
assert.equal(T.pickLocalProvider({ providers }).id, 'sensevoice-local');
assert.equal(T.pickLocalProvider({ providers: [providers[0]] }), undefined);
assert.equal(T.pickLocalProvider({ providers: [{ id: 'another-host-local', location: 'host-local', preparation: { phase: 'ready' } }] }), undefined);

// A storage read failure must not overwrite the unreadable value.
const badStorage = makeStorage();
badStorage.setItem(T.STORE_KEY, '{broken');
const badStore = T.createStore(badStorage, () => clock);
assert.equal(badStore.getSnapshot().error, 'read');
assert.equal(badStorage.getItem(T.STORE_KEY), '{broken');
assert.equal(badStore.add('should not overwrite').ok, false);
assert.equal(badStorage.getItem(T.STORE_KEY), '{broken');

// Keyword fields: AI results, keyword search, manual edits, stale protection and the auto switch.
const keywordStorage = makeStorage();
const keywordStore = T.createStore(keywordStorage, () => clock);
assert.equal(keywordStore.add('今天想到一个开头').ok, true);
let keywordSnap = keywordStore.getSnapshot();
let keywordNote = keywordSnap.state.notes[0];
assert.equal(keywordNote.keywordsState, 'idle');
assert.equal(keywordStore.applyAutoKeywords(keywordNote.id, keywordNote.text, {
  theme: '旋律', keywords: ['副歌', '伴奏', '副歌', '旋律'],
}).ok, true);
keywordSnap = keywordStore.getSnapshot();
keywordNote = keywordSnap.state.notes[0];
assert.equal(keywordNote.theme, '旋律');
assert.deepEqual(Array.from(keywordNote.keywords), ['副歌', '伴奏']);
assert.equal(keywordNote.keywordsState, 'ready');
assert.equal(keywordNote.keywordsManual, false);
assert.equal(T.filterNotes(keywordSnap.state.notes, '副歌', '').length, 1);
assert.equal(T.filterNotes(keywordSnap.state.notes, '旋律', '').length, 1);
const keywordExport = JSON.parse(keywordStore.exportJson().json);
assert.equal(keywordExport.version, 2);
assert.equal(keywordExport.notes[0].theme, '旋律');
assert.deepEqual(Array.from(keywordExport.notes[0].keywords), ['副歌', '伴奏']);

const sixWords = keywordStore.saveManualKeywords(keywordNote.id, '舞台灯光', ['一', '二', '三', '四', '五', '六']);
assert.equal(sixWords.ok, false);
assert.equal(sixWords.error, 'too-many-keywords');
assert.equal(keywordStore.saveManualKeywords(keywordNote.id, '舞台灯光', ['节奏', '期待', '停顿']).ok, true);
keywordNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordNote.theme, '舞台灯光');
assert.deepEqual(Array.from(keywordNote.keywords), ['节奏', '期待', '停顿']);
assert.equal(keywordNote.keywordsManual, true);
assert.equal(T.filterNotes(keywordStore.getSnapshot().state.notes, '舞台灯光', '').length, 1);

clock += 100;
assert.equal(keywordStore.update(keywordNote.id, '今天想到一个开头，再加上一段新的旋律', clock).ok, true);
keywordNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordNote.keywordsStale, true);
assert.equal(keywordNote.theme, '舞台灯光');
assert.equal(keywordNote.keywords.length, 3);
assert.equal(keywordStore.applyAutoKeywords(keywordNote.id, keywordNote.text, { theme: '自动覆盖', keywords: ['不应该写入'] }).ok, false);
assert.equal(keywordStore.getSnapshot().state.notes[0].theme, '舞台灯光');
assert.equal(keywordStore.keepManualKeywords(keywordNote.id).ok, true);
assert.equal(keywordStore.getSnapshot().state.notes[0].keywordsStale, false);
clock += 100;
assert.equal(keywordStore.update(keywordNote.id, '又改了一次开头和旋律', clock).ok, true);
assert.equal(keywordStore.getSnapshot().state.notes[0].keywordsStale, true);
assert.equal(keywordStore.applyRegeneratedKeywords(keywordNote.id, keywordStore.getSnapshot().state.notes[0].text, {
  theme: '新主题', keywords: ['新词一', '新词二'],
}).ok, true);
keywordNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordNote.theme, '新主题');
assert.equal(keywordNote.keywordsManual, false);
assert.equal(keywordNote.keywordsStale, false);
assert.equal(keywordNote.keywordsState, 'ready');

clock += 100;
assert.equal(keywordStore.update(keywordNote.id, '再次修改非手动的正文', clock).ok, true);
keywordNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordNote.theme, '');
assert.equal(keywordNote.keywords.length, 0);
assert.equal(keywordNote.keywordsState, 'idle');

assert.equal(keywordStore.setAutoExtract(false).ok, true);
clock += 100;
assert.equal(keywordStore.add('关闭自动提炼后的新笔记').ok, true);
let closedNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordStore.getSnapshot().state.autoExtract, false);
assert.equal(closedNote.keywordsState, 'idle');
assert.equal(keywordStore.applyAutoKeywords(closedNote.id, closedNote.text, { theme: '不该出现', keywords: [] }).ok, false);
assert.equal(keywordStore.setAutoExtract(true).ok, true);
assert.equal(keywordStore.getSnapshot().state.autoExtract, true);
closedNote = keywordStore.getSnapshot().state.notes[0];
assert.equal(keywordStore.saveManualKeywords(closedNote.id, '手动词', ['友词']).ok, true);
assert.equal(keywordStore.failRegeneratedKeywords(closedNote.id, closedNote.text, '模拟失败').ok, true);
assert.equal(keywordStore.getSnapshot().state.notes[0].keywordsState, 'error');
assert.equal(keywordStore.getSnapshot().state.notes[0].theme, '手动词');
assert.equal(keywordStore.keepManualKeywords(closedNote.id).ok, true);
assert.equal(keywordStore.getSnapshot().state.notes[0].keywordsError, '');
assert.equal(keywordStore.getSnapshot().state.notes[0].keywordsState, 'ready');

// Pure extraction helpers: length caps, JSON fences, duplicate removal and failure messages.
assert.equal(maxAuxiliaryKeywords('x'.repeat(20)), 2);
assert.equal(maxAuxiliaryKeywords('x'.repeat(21)), 3);
assert.equal(maxAuxiliaryKeywords('x'.repeat(80)), 3);
assert.equal(maxAuxiliaryKeywords('x'.repeat(81)), 4);
assert.equal(maxAuxiliaryKeywords('x'.repeat(200)), 4);
assert.equal(maxAuxiliaryKeywords('x'.repeat(201)), 5);
const shortParsed = parseExtraction('```json\n{"theme":"副歌留白","keywords":["节奏","期待","节奏","副歌留白","停顿","多余"]}\n```', '一句很短的话');
assert.equal(shortParsed.theme, '副歌留白');
assert.deepEqual(Array.from(shortParsed.keywords), ['节奏', '期待']);
const longParsed = parseExtraction('模型说：{"theme":"创作方法","keywords":["结构","动机","转折","留白","收束","第六个"]}', '很长的笔记'.repeat(60));
assert.equal(longParsed.keywords.length, 5);
assert.equal(longParsed.keywords[4], '收束');
assert.throws(() => parseExtraction('不是 JSON', '原文'), /格式不正确/);
assert.throws(() => parseExtraction('{"theme":"","keywords":["空"]}', '原文'), /主题词/);
assert.equal(extractionPrompt('只应出现原文').includes('只应出现原文'), true);
assert.equal(failureMessage({ code: 'ACCOUNT_SIGN_IN_REQUIRED' }).includes('未登录'), true);
assert.equal(failureMessage({ code: 'RATE_LIMIT' }).includes('频繁'), true);
assert.equal(failureMessage({ code: 'SOMETHING_ELSE' }).includes('暂时不可用'), true);
assert.equal(T.EXTRACTION_CONTRIBUTION.package, 'dsh-inspiration-collector');
assert.equal(T.EXTRACTION_CONTRIBUTION.descriptors.length, 1);
assert.equal(T.EXTRACTION_CONTRIBUTION.descriptors[0].namespace, 'inspirationCollector');
assert.equal(T.EXTRACTION_CONTRIBUTION.descriptors[0].method, 'extract');
const extractionDescriptor = T.EXTRACTION_CONTRIBUTION.descriptors[0];
assert.equal(extractionDescriptor.parameters[0].codec.mode, 'strict');
assert.equal(typeof extractionDescriptor.parameters[0].codec.create, 'function');
assert.equal(extractionDescriptor.parameters[0].wire, 'text');
assert.equal(extractionDescriptor.parameters[0].source, 'json');
assert.equal(extractionDescriptor.cancellation.parameter, 'signal');
assert.equal(extractionDescriptor.result.mode, 'strict');
assert.equal(typeof extractionDescriptor.result.create, 'function');
const recovered = T.normalizeNote({
  id: 'recovered', text: '旧笔记', createdAt: 1, updatedAt: 1,
  keywordsState: 'error', keywordsError: '自动提炼服务还没有准备好，请稍后重试。',
});
assert.equal(recovered.keywordsState, 'idle', 'a previous local service-not-ready error retries after reload');
assert.equal(recovered.keywordsError, '');

// Background runner: at most two auto jobs, queued work, errors, manual retry and stop-on-switch-off.
function deferredExtract(calls) {
  return function (text, signal) {
    return new Promise((resolve, reject) => {
      const entry = { text, signal, resolve, reject };
      calls.push(entry);
      signal.addEventListener('abort', () => {
        const error = new Error('aborted'); error.name = 'AbortError'; reject(error);
      }, { once: true });
    });
  };
}
const tick = async () => { await new Promise((resolve) => setTimeout(resolve, 0)); };
let runClock = 2000000000000;
let runStore = T.createStore(makeStorage(), () => runClock);
runClock += 1000; assert.equal(runStore.add('第一条等待提炼的笔记').ok, true);
runClock += 1000; assert.equal(runStore.add('第二条等待提炼的笔记').ok, true);
runClock += 1000; assert.equal(runStore.add('第三条等待提炼的笔记').ok, true);
const autoCalls = [];
const runner = T.createExtractionRunner(runStore, deferredExtract(autoCalls));
runner.refresh();
await tick();
assert.equal(autoCalls.length, 2, 'only two automatic requests start at once');
assert.equal(Object.keys(runner.getSnapshot()).length, 2);
autoCalls[0].resolve({ ok: true, value: { theme: '主题甲', keywords: ['甲词', '乙词'] } });
await tick();
assert.equal(autoCalls.length, 3, 'the queued note starts after a slot frees');
assert.equal(runStore.getSnapshot().state.notes.filter((note) => note.keywordsState === 'ready').length, 1);
autoCalls[1].resolve({ ok: true, value: { theme: '主题乙', keywords: ['乙词'] } });
autoCalls[2].resolve({ ok: true, value: { theme: '主题丙', keywords: [] } });
await tick();
assert.equal(runStore.getSnapshot().state.notes.filter((note) => note.keywordsState === 'ready').length, 3);
assert.equal(Object.keys(runner.getSnapshot()).length, 0);
autoCalls.forEach((call) => assert.equal(call.signal.aborted, false));

runClock += 1000; assert.equal(runStore.add('第四条会失败但不自动重试的笔记').ok, true);
await tick();
assert.equal(autoCalls.length, 4);
autoCalls[3].resolve({ ok: false, error: { code: 'inspiration-collector/extraction-failed', message: '模拟自动失败' } });
await tick();
let failedNote = runStore.getSnapshot().state.notes.find((note) => note.text.includes('第四条'));
assert.equal(failedNote.keywordsState, 'error');
assert.equal(failedNote.keywordsError, '模拟自动失败');
runner.refresh();
await tick();
assert.equal(autoCalls.length, 4, 'an error is not retried in a loop');

assert.equal(runStore.setAutoExtract(false).ok, true);
assert.equal(runner.requestReextract(failedNote.id), true);
await tick();
assert.equal(autoCalls.length, 5, 'manual retry still works while auto is off');
autoCalls[4].resolve({ ok: true, value: { theme: '手动主题', keywords: ['手动词'] } });
await tick();
failedNote = runStore.getSnapshot().state.notes.find((note) => note.id === failedNote.id);
assert.equal(failedNote.theme, '手动主题');
assert.equal(failedNote.keywordsState, 'ready');
assert.equal(runStore.getSnapshot().state.autoExtract, false);
runner.dispose();

let abortClock = 2100000000000;
const abortStore = T.createStore(makeStorage(), () => abortClock);
abortClock += 1000; assert.equal(abortStore.add('关闭开关时正在提炼的笔记').ok, true);
const abortCalls = [];
const abortRunner = T.createExtractionRunner(abortStore, deferredExtract(abortCalls));
abortRunner.refresh();
await tick();
assert.equal(abortCalls.length, 1);
const inFlightSignal = abortCalls[0].signal;
assert.equal(abortStore.setAutoExtract(false).ok, true);
assert.equal(inFlightSignal.aborted, true, 'turning auto off aborts the in-flight automatic request');
await tick();
const abortedNote = abortStore.getSnapshot().state.notes[0];
assert.equal(abortedNote.keywordsState, 'idle', 'an aborted automatic result is not saved');
assert.equal(abortedNote.keywordsError, '');
assert.equal(Object.keys(abortRunner.getSnapshot()).length, 0);
abortRunner.dispose();

// Regression: the mounted namespace is a Cordis service, not an own property on
// ctx.remote. The plugin must wait for it through ctx.inject() and then use it.
const applyStorage = makeStorage();
sandbox.window.localStorage = applyStorage;
applyStorage.setItem(T.STORE_KEY, JSON.stringify({
  version: 2, autoExtract: true, legacyMigrated: true, legacyMigratedAt: 0,
  notes: [{ id: 'apply-regression-note', text: '一段需要提炼的测试原文。', createdAt: 1, updatedAt: 1 }],
}));
let injectedDependency = null;
let extractionService = null;
let mountCalls = 0;
const applyCalls = [];
const applyContext = {
  remote: {
    async $mount(contribution) {
      mountCalls += 1;
      assert.equal(contribution.package, 'dsh-inspiration-collector');
      extractionService = {
        async extract(text, signal) {
          applyCalls.push({ text, hasSignal: Boolean(signal && typeof signal.aborted === 'boolean') });
          return { ok: true, value: { theme: '注入回归主题', keywords: ['注入回归词'] } };
        },
      };
      return async () => {};
    },
  },
  inject(deps, callback) {
    if (deps.includes('remote.inspirationCollector')) {
      injectedDependency = deps.slice();
      callback({ remote: { inspirationCollector: extractionService } });
      return Promise.resolve();
    }
    return { then: () => {}, dispose: async () => {} };
  },
  effect(fn) { return fn(); },
  locale: { register() { return () => {}; }, bind() { return (key) => key; } },
  slots: { inject(_name, callback) { callback(); return () => {}; }, register() { return () => {}; } },
};
await plugin.apply(applyContext);
assert.deepEqual(Array.from(injectedDependency), ['remote.inspirationCollector']);
for (let i = 0; i < 60 && applyCalls.length === 0; i += 1) await new Promise((resolve) => setTimeout(resolve, 10));
assert.equal(mountCalls, 1);
assert.equal(applyCalls.length, 1);
assert.equal(applyCalls[0].text, '一段需要提炼的测试原文。');
assert.equal(applyCalls[0].hasSignal, true);
for (let i = 0; i < 60; i += 1) {
  const saved = JSON.parse(applyStorage.getItem(T.STORE_KEY));
  if (saved.notes[0].keywordsState === 'ready') break;
  await new Promise((resolve) => setTimeout(resolve, 10));
}
const applied = JSON.parse(applyStorage.getItem(T.STORE_KEY));
assert.equal(applied.notes[0].keywordsState, 'ready');
assert.equal(applied.notes[0].theme, '注入回归主题');
assert.deepEqual(Array.from(applied.notes[0].keywords), ['注入回归词']);
assert.equal(applied.notes[0].text, '一段需要提炼的测试原文。');
const diagnostic = JSON.parse(applyStorage.getItem('dsh.inspiration-collector.diagnostic.v1'));
assert.equal(diagnostic.mounted, true);
assert.equal(diagnostic.service, true);
assert.equal(diagnostic.error, '');

const imageMetadata = T.normalizeImages([
  { id: 'img-a', name: '灵感 1.png', type: 'image/png', size: 1000 },
  { id: 'img-a', name: '重复', type: 'image/png', size: 1000 },
  { id: 'bad-type', name: 'x.svg', type: 'image/svg+xml', size: 1000 },
  { id: 'too-big', name: 'big.jpg', type: 'image/jpeg', size: T.MAX_IMAGE_BYTES + 1 },
  { id: 'img-b', name: '照片.jpg', type: 'IMAGE/JPEG', size: 2000 },
  { id: 'img-c', name: '图 3.webp', type: 'image/webp', size: 3000 },
  { id: 'img-d', name: '图 4.gif', type: 'image/gif', size: 4000 },
  { id: 'img-e', name: '第五张.png', type: 'image/png', size: 5000 },
]);
assert.equal(imageMetadata.length, T.MAX_IMAGES_PER_NOTE);
assert.deepEqual(Array.from(imageMetadata, (image) => image.id), ['img-a', 'img-b', 'img-c', 'img-d']);
assert.equal(imageMetadata[1].type, 'image/jpeg');
assert.equal(T.imageTypeSupported('image/svg+xml'), false);
assert.equal(T.normalizeImages('not an array').length, 0);

let imageClock = 2300000000000;
const imageStorage = makeStorage();
const imageStore = T.createStore(imageStorage, () => imageClock);
assert.equal(T.createStore(makeStorage(), () => imageClock).add('', undefined, imageMetadata).error, 'empty', 'image attachments still need a note sentence');
assert.equal(imageStore.add('带图的笔记', undefined, imageMetadata).ok, true);
let imageNote = imageStore.getSnapshot().state.notes[0];
assert.equal(imageNote.images.length, 4);
assert.equal(imageNote.text, '带图的笔记');
assert.equal(imageStore.update(imageNote.id, '改过的正文').ok, true);
imageNote = imageStore.getSnapshot().state.notes[0];
assert.equal(imageNote.images.length, 4);
const exportedWithImages = imageStore.exportJson();
const exportedObject = JSON.parse(exportedWithImages.json);
assert.equal('images' in exportedObject.notes[0], false, 'text backup does not claim to contain local image blobs');
const importedStorage = makeStorage();
importedStorage.setItem(T.STORE_KEY, JSON.stringify({
  version: 2, autoExtract: false, legacyMigrated: true,
  notes: [Object.assign({}, imageNote, { text: '旧正文', updatedAt: imageNote.updatedAt - 1 })],
}));
const restoreStore = T.createStore(importedStorage, () => imageClock + 1000);
const restored = restoreStore.importJson(exportedWithImages.json);
assert.equal(restored.ok, true);
assert.equal(restored.updated, 1);
const restoredImageNote = restoreStore.getSnapshot().state.notes[0];
assert.equal(restoredImageNote.text, '改过的正文');
assert.deepEqual(Array.from(restoredImageNote.images, (image) => image.id), ['img-a', 'img-b', 'img-c', 'img-d'], 'text import into an existing note keeps its local images');

// Layout preference: normalized, stored separately from note data, and safe when storage is unavailable.
assert.equal(T.LAYOUT_KEY, 'dsh.inspiration-collector.layout.v1');
assert.notEqual(T.LAYOUT_KEY, T.STORE_KEY, 'layout preference does not touch note data');
assert.equal(T.normalizeLayoutMode('horizontal'), 'horizontal');
assert.equal(T.normalizeLayoutMode('vertical'), 'vertical');
assert.equal(T.normalizeLayoutMode('  HORIZONTAL  '), 'horizontal');
assert.equal(T.normalizeLayoutMode('grid'), 'vertical');
assert.equal(T.normalizeLayoutMode(''), 'vertical');
assert.equal(T.normalizeLayoutMode(null), 'vertical');
assert.equal(T.normalizeLayoutMode(undefined), 'vertical');
const layoutStorage = makeStorage();
assert.equal(T.readLayoutMode(layoutStorage), 'vertical', 'defaults to the vertical timeline');
assert.equal(T.writeLayoutMode(layoutStorage, 'horizontal').ok, true);
assert.equal(layoutStorage.getItem(T.LAYOUT_KEY), 'horizontal');
assert.equal(T.readLayoutMode(layoutStorage), 'horizontal', 'layout choice persists across reloads');
assert.equal(T.writeLayoutMode(layoutStorage, 'unknown').mode, 'vertical');
assert.equal(layoutStorage.getItem(T.LAYOUT_KEY), 'vertical');
layoutStorage.setItem(T.LAYOUT_KEY, 'unexpected');
assert.equal(T.readLayoutMode(layoutStorage), 'vertical', 'unknown stored values normalize to vertical');
const brokenLayoutStorage = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
};
assert.equal(T.readLayoutMode(brokenLayoutStorage), 'vertical', 'unreadable preference falls back without throwing');
assert.deepEqual({ ...T.writeLayoutMode(brokenLayoutStorage, 'horizontal') }, { ok: false, mode: 'horizontal', error: 'write' });
assert.equal(T.readLayoutMode(null), 'vertical');
assert.equal(T.writeLayoutMode(null, 'horizontal').ok, false);
let layoutWriteCalls = 0;
const guardedLayoutStorage = {
  getItem() { return null; },
  setItem() { layoutWriteCalls += 1; },
};
assert.deepEqual({ ...T.resolveLayoutChoice(guardedLayoutStorage, 'horizontal', 'horizontal') },
  { ok: true, mode: 'horizontal', changed: false }, 'choosing the current layout is a no-op');
assert.equal(layoutWriteCalls, 0);
assert.deepEqual({ ...T.resolveLayoutChoice(guardedLayoutStorage, 'vertical', 'horizontal') },
  { ok: true, mode: 'horizontal', changed: true });
assert.equal(layoutWriteCalls, 1);
assert.deepEqual({ ...T.resolveLayoutChoice(brokenLayoutStorage, 'vertical', 'horizontal') },
  { ok: false, mode: 'vertical', changed: false, error: 'write' }, 'a failed save keeps the current layout');
assert.deepEqual({ ...T.resolveLayoutChoice(brokenLayoutStorage, 'horizontal', 'vertical') },
  { ok: false, mode: 'horizontal', changed: false, error: 'write' }, 'a failed save does not pretend the request succeeded');
assert.deepEqual({ ...T.resolveLayoutChoice(null, 'vertical', 'horizontal') },
  { ok: false, mode: 'vertical', changed: false, error: 'write' });
layoutStorage.setItem(T.LAYOUT_KEY, 'horizontal');
const layoutNoteStorage = makeStorage();
layoutNoteStorage.setItem(T.LAYOUT_KEY, 'horizontal');
const layoutNoteStore = T.createStore(layoutNoteStorage, () => clock);
assert.equal(layoutNoteStore.add('切换排版后仍然能记下').ok, true);
assert.equal(layoutNoteStorage.getItem(T.LAYOUT_KEY), 'horizontal', 'saving notes leaves the layout preference intact');
assert.equal(layoutNoteStore.getSnapshot().state.notes[0].text, '切换排版后仍然能记下');

// Keyword chips keep a selected state only while the active search matches that word.
assert.equal(T.isKeywordActive('旋律', '旋律'), true);
assert.equal(T.isKeywordActive('  旋律  ', ' 旋律 '), true);
assert.equal(T.isKeywordActive('MELODY', 'melody'), true);
assert.equal(T.isKeywordActive('', '旋律'), false);
assert.equal(T.isKeywordActive('   ', '旋律'), false);
assert.equal(T.isKeywordActive('旋律', ''), false);
assert.equal(T.isKeywordActive('旋律', null), false);
assert.equal(T.isKeywordActive('副歌', '旋律'), false);

// Stable per-note palette: 8-12 distinct accents, derived from note id only.
assert.ok(Array.isArray(T.NOTE_PALETTE) && T.NOTE_PALETTE.length >= 8 && T.NOTE_PALETTE.length <= 12);
assert.equal(new Set(T.NOTE_PALETTE.map((entry) => entry.color)).size, T.NOTE_PALETTE.length, 'palette colours are unique');
for (const entry of T.NOTE_PALETTE) {
  assert.match(entry.name, /^[a-z]+$/);
  assert.match(entry.color, /^#[0-9a-f]{6}$/i);
}
const paletteNote = { id: 'palette-note-a', createdAt: 123, theme: '旋律', keywords: ['副歌'] };
const paletteIndex = T.noteColorIndex(paletteNote);
assert.ok(Number.isInteger(paletteIndex) && paletteIndex >= 0 && paletteIndex < T.NOTE_PALETTE.length);
assert.equal(paletteIndex, T.noteColorIndex({ id: 'palette-note-a', createdAt: 999, theme: '完全不同的主题', keywords: [] }), 'colour depends only on the note id, not AI theme or time');
assert.deepEqual(T.noteAccent(paletteNote), T.noteAccent({ id: 'palette-note-a' }), 'accent is stable across renders');
assert.equal(T.noteAccent(paletteNote).color, T.NOTE_PALETTE[paletteIndex].color);
assert.equal(T.noteAccent(paletteNote).name, T.NOTE_PALETTE[paletteIndex].name);
assert.equal(T.noteColorIndex({ createdAt: 555 }), T.noteColorIndex({ createdAt: 555 }), 'fallback seed is stable when id is missing');
const seenAccents = new Set();
for (let i = 0; i < 60; i += 1) seenAccents.add(T.noteColorIndex({ id: 'sample-note-' + i }));
assert.ok(seenAccents.size >= 5, 'different note ids spread across the palette');

// Collision-free allocation: id-sorted base colour + linear probing, distinct up to the palette size.
const realCollisionIds = ['nmy2mcrlwe0n1n0y', 'nmw0i9idevpyru'];
assert.equal(T.noteColorIndex({ id: realCollisionIds[0] }), T.noteColorIndex({ id: realCollisionIds[1] }), 'the two reported real ids share the same base preference');
const collisionNotes = [
  ...realCollisionIds.map((id) => ({ id })),
  { id: 'collide-test-2' }, { id: 'collide-test-17' }, { id: 'collide-test-35' },
];
const collisionMap = T.buildNoteAccentMap(collisionNotes);
assert.equal(collisionMap.size, 5, 'all five colliding ids are present in the accent map');
for (const note of collisionNotes) assert.equal(typeof collisionMap.get(note.id).index, 'number');
assert.equal(new Set(collisionNotes.map((note) => collisionMap.get(note.id).index)).size, 5, 'five colliding notes land on five different colours');
assert.equal(new Set(collisionNotes.map((note) => collisionMap.get(note.id).color)).size, 5, 'five colliding notes get five different colour values');
assert.notEqual(collisionMap.get(realCollisionIds[0]).index, collisionMap.get(realCollisionIds[1]).index, 'the two reported colliding ids get different colours');
const collisionReordered = T.buildNoteAccentMap(collisionNotes.slice().reverse());
for (const note of collisionNotes) {
  assert.equal(collisionReordered.get(note.id).index, collisionMap.get(note.id).index, 'reordering colliding input keeps the same mapping');
}

const tenPaletteNotes = Array.from({ length: 10 }, (_, i) => ({ id: 'n' + (2000 + i).toString(36) + 'palette' + i }));
const tenPaletteMap = T.buildNoteAccentMap(tenPaletteNotes);
assert.equal(tenPaletteMap.size, 10);
const tenIndices = new Set(tenPaletteNotes.map((note) => tenPaletteMap.get(note.id).index));
assert.equal(tenIndices.size, 10, 'ten distinct notes use all ten palette colours');
assert.equal(new Set(tenPaletteNotes.map((note) => tenPaletteMap.get(note.id).color)).size, 10, 'ten distinct notes never share a colour');
for (const note of tenPaletteNotes) {
  assert.ok(tenPaletteMap.get(note.id).index >= 0 && tenPaletteMap.get(note.id).index < T.NOTE_PALETTE.length);
}
const reversedPaletteMap = T.buildNoteAccentMap(tenPaletteNotes.slice().reverse());
for (const note of tenPaletteNotes) {
  assert.equal(reversedPaletteMap.get(note.id).index, tenPaletteMap.get(note.id).index, 'reordering input keeps the same mapping for ' + note.id);
  assert.equal(reversedPaletteMap.get(note.id).color, tenPaletteMap.get(note.id).color);
}
const filteredPaletteMap = T.buildNoteAccentMap(tenPaletteNotes);
for (const note of tenPaletteNotes.slice(2, 5)) {
  assert.equal(filteredPaletteMap.get(note.id).index, tenPaletteMap.get(note.id).index, 'a filtered view looks up the same full-list mapping');
}
const addedPaletteMap = T.buildNoteAccentMap(collisionNotes.concat([{ id: 'nzzz-new-note' }]));
for (const note of collisionNotes) {
  assert.equal(addedPaletteMap.get(note.id).index, collisionMap.get(note.id).index, 'adding a newer note keeps existing colours for ' + note.id);
}
const elevenPaletteMap = T.buildNoteAccentMap(tenPaletteNotes.concat([{ id: 'nzzzz-extra' }]));
assert.equal(elevenPaletteMap.size, 11);
assert.ok(elevenPaletteMap.get('nzzzz-extra').index >= 0 && elevenPaletteMap.get('nzzzz-extra').index < T.NOTE_PALETTE.length, 'notes beyond the palette reuse a palette colour');
const duplicatePaletteMap = T.buildNoteAccentMap([{ id: 'dup-note' }, { id: 'dup-note' }, null, {}, { id: '' }]);
assert.equal(duplicatePaletteMap.size, 1, 'duplicate and invalid note entries are ignored');
assert.equal(T.buildNoteAccentMap(null).size, 0);
assert.equal(T.buildNoteAccentMap('bad').size, 0);

// Video and music attachments: limits, MIME aliases, extension fallback and legacy defaults.
assert.equal(T.MAX_VIDEOS_PER_NOTE, 2);
assert.equal(T.MAX_VIDEO_BYTES, 200 * 1024 * 1024);
assert.equal(T.MAX_AUDIOS_PER_NOTE, 2);
assert.equal(T.MAX_AUDIO_BYTES, 30 * 1024 * 1024);
assert.deepEqual(Array.from(T.VIDEO_TYPES), ['video/mp4', 'video/webm', 'video/ogg']);
for (const type of ['video/mp4', 'video/webm', 'video/ogg']) assert.equal(T.videoTypeSupported(type), true);
assert.equal(T.videoTypeSupported('video/quicktime'), false);
assert.equal(T.videoTypeSupported('image/png'), false);
assert.equal(T.normalizeMediaType('video', '', 'clip.MP4'), 'video/mp4');
assert.equal(T.normalizeMediaType('video', 'application/octet-stream', 'clip.webm'), 'video/webm');
assert.equal(T.normalizeMediaType('video', 'video/ogg', ''), 'video/ogg');
for (const type of ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/flac', 'audio/webm']) {
  assert.equal(T.audioTypeSupported(type), true, type + ' is supported');
}
assert.equal(T.audioTypeSupported('audio/midi'), false);
assert.equal(T.audioTypeSupported('video/mp4'), false);
assert.equal(T.normalizeMediaType('audio', 'audio/mp3', ''), 'audio/mpeg');
assert.equal(T.normalizeMediaType('audio', 'audio/x-wav', ''), 'audio/wav');
assert.equal(T.normalizeMediaType('audio', 'audio/x-m4a', ''), 'audio/mp4');
assert.equal(T.normalizeMediaType('audio', '', 'song.m4a'), 'audio/mp4');
assert.equal(T.normalizeMediaType('audio', 'application/octet-stream', 'song.flac'), 'audio/flac');
assert.equal(T.normalizeMediaType('audio', '', 'song.bin'), '');

const oldNoteDefaults = T.normalizeNote({ id: 'old-defaults', text: '旧笔记没有媒体字段', createdAt: 777, updatedAt: 777 });
assert.deepEqual(Array.from(oldNoteDefaults.images), []);
assert.deepEqual(Array.from(oldNoteDefaults.videos), []);
assert.deepEqual(Array.from(oldNoteDefaults.audios), []);

const videoMetadata = T.normalizeVideos([
  { id: 'v1', name: ' clip.mp4 ', type: 'video/mp4', size: 1000 },
  { id: 'v1', name: '重复', type: 'video/mp4', size: 1000 },
  { id: 'bad-type', name: 'clip.mov', type: 'video/quicktime', size: 1000 },
  { id: 'too-big', name: 'big.mp4', type: 'video/mp4', size: T.MAX_VIDEO_BYTES + 1 },
  { id: 'zero', name: 'zero.mp4', type: 'video/mp4', size: 0 },
  { id: 'v2', name: '镜头.WebM', type: 'VIDEO/WEBM', size: 2000 },
  { id: 'v3', name: '第三段.ogv', type: 'video/ogg', size: 3000 },
]);
assert.equal(videoMetadata.length, T.MAX_VIDEOS_PER_NOTE);
assert.deepEqual(Array.from(videoMetadata, (item) => item.id), ['v1', 'v2']);
assert.equal(videoMetadata[0].name, 'clip.mp4');
assert.equal(videoMetadata[1].type, 'video/webm');
assert.equal(T.normalizeVideos('not an array').length, 0);
assert.equal(T.normalizeVideos([{ id: 'x'.repeat(121), type: 'video/mp4', size: 10 }]).length, 0);
assert.equal(T.normalizeVideos([{ id: 'no-name', type: 'video/webm', size: 10 }])[0].name, 'video');

const audioMetadata = T.normalizeAudios([
  { id: 'a1', name: 'song.mp3', type: 'audio/mp3', size: 1000 },
  { id: 'bad-type', name: 'noise.mid', type: 'audio/midi', size: 1000 },
  { id: 'too-big', name: 'big.wav', type: 'audio/wav', size: T.MAX_AUDIO_BYTES + 1 },
  { id: 'a2', name: 'voice.m4a', type: '', size: 2000 },
  { id: 'a3', name: 'extra.flac', type: 'audio/flac', size: 3000 },
]);
assert.equal(audioMetadata.length, T.MAX_AUDIOS_PER_NOTE);
assert.deepEqual(Array.from(audioMetadata, (item) => item.id), ['a1', 'a2']);
assert.deepEqual(Array.from(audioMetadata, (item) => item.type), ['audio/mpeg', 'audio/mp4']);
assert.equal(T.normalizeAudios('not an array').length, 0);
assert.equal(T.normalizeAudios([{ id: 'no-name', type: 'audio/ogg', size: 10 }])[0].name, 'audio');

// Notes keep image, video and audio metadata; backups omit binary metadata and imports keep local attachments.
let mediaClock = 2400000000000;
const mediaStorage = makeStorage();
const mediaStore = T.createStore(mediaStorage, () => mediaClock);
assert.equal(mediaStore.add('带视频和音乐的笔记', undefined, imageMetadata, videoMetadata, audioMetadata).ok, true);
let mediaNote = mediaStore.getSnapshot().state.notes[0];
assert.deepEqual(Array.from(mediaNote.images, (item) => item.id), ['img-a', 'img-b', 'img-c', 'img-d']);
assert.deepEqual(Array.from(mediaNote.videos, (item) => item.id), ['v1', 'v2']);
assert.deepEqual(Array.from(mediaNote.audios, (item) => item.id), ['a1', 'a2']);
mediaClock += 100;
assert.equal(mediaStore.update(mediaNote.id, '改过的媒体笔记').ok, true);
mediaNote = mediaStore.getSnapshot().state.notes[0];
assert.deepEqual(Array.from(mediaNote.images, (item) => item.id), ['img-a', 'img-b', 'img-c', 'img-d']);
assert.deepEqual(Array.from(mediaNote.videos, (item) => item.id), ['v1', 'v2']);
assert.deepEqual(Array.from(mediaNote.audios, (item) => item.id), ['a1', 'a2']);
const mediaExport = mediaStore.exportJson();
assert.equal(mediaExport.ok, true);
const mediaExportObject = JSON.parse(mediaExport.json);
for (const field of ['images', 'videos', 'audios']) {
  assert.equal(field in mediaExportObject.notes[0], false, 'text backup does not include ' + field);
}
const freshMediaStore = T.createStore(makeStorage(), () => mediaClock);
const freshMediaImport = freshMediaStore.importJson(mediaExport.json);
assert.equal(freshMediaImport.added, 1);
const freshMediaNote = freshMediaStore.getSnapshot().state.notes[0];
assert.deepEqual(Array.from(freshMediaNote.images), []);
assert.deepEqual(Array.from(freshMediaNote.videos), []);
assert.deepEqual(Array.from(freshMediaNote.audios), []);
const mediaImportStorage = makeStorage();
mediaImportStorage.setItem(T.STORE_KEY, JSON.stringify({
  version: 2, autoExtract: false, legacyMigrated: true,
  notes: [Object.assign({}, mediaNote, { text: '旧正文', updatedAt: mediaNote.updatedAt - 1 })],
}));
const mediaRestoreStore = T.createStore(mediaImportStorage, () => mediaClock + 1000);
const mediaRestored = mediaRestoreStore.importJson(mediaExport.json);
assert.equal(mediaRestored.ok, true);
assert.equal(mediaRestored.updated, 1);
const restoredMediaNote = mediaRestoreStore.getSnapshot().state.notes[0];
assert.equal(restoredMediaNote.text, '改过的媒体笔记');
assert.deepEqual(Array.from(restoredMediaNote.images, (item) => item.id), ['img-a', 'img-b', 'img-c', 'img-d'], 'import keeps local images');
assert.deepEqual(Array.from(restoredMediaNote.videos, (item) => item.id), ['v1', 'v2'], 'import keeps local videos');
assert.deepEqual(Array.from(restoredMediaNote.audios, (item) => item.id), ['a1', 'a2'], 'import keeps local audios');
assert.deepEqual(Array.from(T.collectAttachmentIds(mediaNote)), ['img-a', 'img-b', 'img-c', 'img-d', 'v1', 'v2', 'a1', 'a2'], 'deleting a note cleans up every attachment id');
assert.deepEqual(Array.from(T.collectAttachmentIds(null)), []);
assert.deepEqual(Array.from(T.collectAttachmentIds({ images: [{ id: 'x' }, { id: 'x' }, { id: '' }], videos: [{ id: 'v' }], audios: 'bad' })), ['x', 'v']);

// Saved attachments can be removed one at a time; other media and notes stay intact.
const expectRemoveError = (result, code) => {
  assert.equal(result.ok, false);
  assert.equal(result.error, code);
};
let removeClock = 2500000000000;
const removeStorage = makeStorage();
const removeStore = T.createStore(removeStorage, () => removeClock);
assert.equal(removeStore.add('第一条笔记', undefined, imageMetadata, videoMetadata, audioMetadata).ok, true);
removeClock += 1000;
assert.equal(removeStore.add('第二条笔记', undefined, [imageMetadata[0]], [], []).ok, true);
const removeNotes = removeStore.getSnapshot().state.notes;
const firstNoteId = removeNotes.find((note) => note.text === '第一条笔记').id;
const secondNoteId = removeNotes.find((note) => note.text === '第二条笔记').id;
expectRemoveError(removeStore.removeAttachment(firstNoteId, 'unknown', 'v1'), 'invalid');
expectRemoveError(removeStore.removeAttachment(firstNoteId, 'video', ''), 'invalid');
expectRemoveError(removeStore.removeAttachment('no-such-note', 'video', 'v1'), 'missing');
expectRemoveError(removeStore.removeAttachment(firstNoteId, 'video', 'not-in-note'), 'missing-attachment');
assert.equal(removeStore.removeAttachment(firstNoteId, 'video', 'v1').ok, true);
let firstNote = removeStore.getSnapshot().state.notes.find((note) => note.id === firstNoteId);
assert.deepEqual(Array.from(firstNote.videos, (item) => item.id), ['v2'], 'only the chosen video is removed');
assert.deepEqual(Array.from(firstNote.images, (item) => item.id), ['img-a', 'img-b', 'img-c', 'img-d'], 'images survive video removal');
assert.deepEqual(Array.from(firstNote.audios, (item) => item.id), ['a1', 'a2'], 'music survives video removal');
assert.equal(removeStore.removeAttachment(firstNoteId, 'audio', 'a1').ok, true);
assert.equal(removeStore.removeAttachment(firstNoteId, 'image', 'img-b').ok, true);
firstNote = removeStore.getSnapshot().state.notes.find((note) => note.id === firstNoteId);
assert.deepEqual(Array.from(firstNote.audios, (item) => item.id), ['a2'], 'only the chosen track is removed');
assert.deepEqual(Array.from(firstNote.images, (item) => item.id), ['img-a', 'img-c', 'img-d'], 'only the chosen image is removed');
assert.deepEqual(Array.from(T.collectAttachmentIds(firstNote)), ['img-a', 'img-c', 'img-d', 'v2', 'a2'], 'remaining attachment ids stay collectable for later cleanup');
expectRemoveError(removeStore.removeAttachment(firstNoteId, 'video', 'v1'), 'missing-attachment');
const secondNote = removeStore.getSnapshot().state.notes.find((note) => note.id === secondNoteId);
assert.deepEqual(Array.from(secondNote.images, (item) => item.id), ['img-a'], 'other notes are untouched');
const reopenedRemoveStore = T.createStore(removeStorage, () => removeClock + 5000);
const reopenedFirstNote = reopenedRemoveStore.getSnapshot().state.notes.find((note) => note.id === firstNoteId);
assert.deepEqual(Array.from(reopenedFirstNote.images, (item) => item.id), ['img-a', 'img-c', 'img-d']);
assert.deepEqual(Array.from(reopenedFirstNote.videos, (item) => item.id), ['v2']);
assert.deepEqual(Array.from(reopenedFirstNote.audios, (item) => item.id), ['a2']);
const removedExport = JSON.parse(reopenedRemoveStore.exportJson().json);
for (const field of ['images', 'videos', 'audios']) {
  assert.equal(field in removedExport.notes[0], false, 'text backup still omits ' + field + ' after removal');
}

// Clipboard image parsing, default names and attachment planning (paste-to-attach).
assert.equal(T.pasteImageStamp(new Date(2026, 11, 25, 19, 14, 50)), '20261225-191450');
assert.equal(T.imageExtensionForType('image/jpeg'), 'jpg');
assert.equal(T.imageExtensionForType('image/png'), 'png');
assert.equal(T.imageExtensionForType('image/webp'), 'webp');
assert.equal(T.imageExtensionForType('image/heic'), '');
const fakeSlice = () => ({ size: 10 });
const clipboardFile = (name, type, size) => ({ name, type, size, slice: fakeSlice });
const clipboardItems = {
  items: [
    { kind: 'string', type: 'text/plain', getAsFile: () => null },
    { kind: 'file', type: 'image/png', getAsFile: () => clipboardFile('', 'image/png', 120) },
    { kind: 'file', type: 'image/jpeg', getAsFile: () => clipboardFile('photo.jpg', 'image/jpeg', 340) },
    { kind: 'file', type: 'application/pdf', getAsFile: () => clipboardFile('doc.pdf', 'application/pdf', 90) },
  ],
  files: [clipboardFile('fallback.png', 'image/png', 50)],
};
const clipboardImages = T.collectClipboardImages(clipboardItems, '20261225-191450', '粘贴图片');
assert.equal(clipboardImages.length, 2, 'items images are collected and non-image items ignored');
assert.equal(clipboardImages[0].name, '粘贴图片-20261225-191450.png', 'unnamed clipboard image gets a friendly timestamped name');
assert.equal(clipboardImages[0].type, 'image/png');
assert.equal(clipboardImages[1].name, 'photo.jpg', 'original clipboard file name is preserved');
assert.equal(clipboardImages[1].type, 'image/jpeg');
const clipboardFallback = T.collectClipboardImages({
  items: null,
  files: [
    clipboardFile('', 'image/webp', 80),
    clipboardFile('notes.txt', 'text/plain', 20),
    clipboardFile('', 'image/heic', 30),
  ],
}, '20261225-191451', 'Pasted image');
assert.equal(clipboardFallback.length, 2, 'clipboardData.files is used as fallback and only image entries are kept');
assert.equal(clipboardFallback[0].name, 'Pasted image-20261225-191451.webp');
assert.equal(clipboardFallback[1].type, 'image/heic', 'unsupported image MIME still reaches validation so it can be warned about');
assert.deepEqual(Array.from(T.collectClipboardImages(null, 'x', 'y')), []);
assert.deepEqual(Array.from(T.collectClipboardImages({ items: [{ kind: 'file', type: 'image/png', getAsFile: () => null }], files: null }, 'x', 'y')), []);
const unnamedPair = T.collectClipboardImages({
  items: [
    { kind: 'file', type: 'image/png', getAsFile: () => clipboardFile('', 'image/png', 10) },
    { kind: 'file', type: 'image/gif', getAsFile: () => clipboardFile('', 'image/gif', 10) },
  ],
}, 'stamp', '粘贴图片');
assert.equal(unnamedPair[0].name, '粘贴图片-stamp.png');
assert.equal(unnamedPair[1].name, '粘贴图片-stamp-2.gif');

// The vm has no File constructor, so clipboardEntryFile exercises its plain fallback wrapper.
const pastedWrapper = T.clipboardEntryFile(clipboardImages[0]);
assert.equal(pastedWrapper.name, '粘贴图片-20261225-191450.png');
assert.equal(pastedWrapper.type, 'image/png');
assert.equal(pastedWrapper.size, 120);
const pastedKept = T.clipboardEntryFile({ file: clipboardFile('same.png', 'image/png', 10), name: 'same.png', type: 'image/png' });
assert.equal(typeof pastedKept.slice, 'function');

// planAttachmentAdd enforces per-note quotas, MIME allow-list and size caps for both main and edit scopes.
const fivePngs = Array.from({ length: 5 }, (_, i) => ({ name: 'p' + i + '.png', type: 'image/png', size: 100 + i }));
let addPlan = T.planAttachmentAdd('image', fivePngs, 0, 0);
assert.deepEqual(Array.from(addPlan.chosen, (file) => file.name), ['p0.png', 'p1.png', 'p2.png', 'p3.png']);
assert.equal(addPlan.ignored, 1, 'fifth image exceeds the 4-image note quota');
addPlan = T.planAttachmentAdd('image', fivePngs, 2, 1);
assert.deepEqual(Array.from(addPlan.chosen, (file) => file.name), ['p0.png'], 'saved plus pending images count toward the edit quota');
assert.equal(addPlan.ignored, 4);
addPlan = T.planAttachmentAdd('image', [
  { name: 'ok.png', type: 'image/png', size: 200 },
  { name: 'huge.png', type: 'image/png', size: T.MAX_IMAGE_BYTES + 1 },
  { name: 'bad.heic', type: 'image/heic', size: 200 },
  { name: 'fake.png', type: 'text/plain', size: 200 },
  { name: 'zero.png', type: 'image/png', size: 0 },
], 0, 0);
assert.deepEqual(Array.from(addPlan.chosen, (file) => file.name), ['ok.png']);
assert.equal(addPlan.ignored, 4);
assert.equal(T.planAttachmentAdd('image', fivePngs, 4, 0).chosen.length, 0);
addPlan = T.planAttachmentAdd('video', [{ name: 'a.mp4', type: 'video/mp4', size: 10 }, { name: 'b.webm', type: 'video/webm', size: 10 }, { name: 'c.mp4', type: 'video/quicktime', size: 10 }], 1, 1);
assert.deepEqual(Array.from(addPlan.chosen, (file) => file.name), [], 'one saved plus one pending video already fills the quota of two');
assert.equal(addPlan.ignored, 3);
addPlan = T.planAttachmentAdd('audio', [{ name: 'a.mp3', type: 'audio/mpeg', size: 10 }, { name: 'b.mp3', type: 'audio/mpeg', size: 10 }], 1, 0);
assert.deepEqual(Array.from(addPlan.chosen, (file) => file.name), ['a.mp3']);
assert.equal(addPlan.ignored, 1);

// Editing an existing note can append images, videos and audio while keeping saved attachments and keyword rules.
let editClock = 2600000000000;
const editStorage = makeStorage();
const editStore = T.createStore(editStorage, () => editClock);
const findNote = (storeInstance, id) => storeInstance.getSnapshot().state.notes.find((note) => note.id === id);
assert.equal(editStore.add('原始笔记', undefined, [
  { id: 'old-img', name: 'old.png', type: 'image/png', size: 100 },
], [
  { id: 'old-vid', name: 'old.mp4', type: 'video/mp4', size: 300 },
], [
  { id: 'old-aud', name: 'old.mp3', type: 'audio/mpeg', size: 200 },
]).ok, true);
const editNoteId = editStore.getSnapshot().state.notes[0].id;
assert.equal(editStore.applyAutoKeywords(editNoteId, '原始笔记', { theme: '原主题', keywords: ['原词'] }).ok, true);
editClock += 500;
const attachmentOnly = editStore.update(editNoteId, '原始笔记', undefined, {
  images: [{ id: 'new-img', name: 'new.png', type: 'image/png', size: 150 }],
  videos: [{ id: 'new-vid', name: 'new.mp4', type: 'video/mp4', size: 350 }],
  audios: [{ id: 'new-aud', name: 'new.mp3', type: 'audio/mpeg', size: 250 }],
});
assert.equal(attachmentOnly.ok, true);
assert.equal(attachmentOnly.unchanged, undefined);
let editedNote = findNote(editStore, editNoteId);
assert.equal(editedNote.text, '原始笔记');
assert.equal(editedNote.updatedAt, editClock, 'adding only attachments refreshes updatedAt so the card shows edited');
assert.ok(editedNote.updatedAt > editedNote.createdAt);
assert.deepEqual(Array.from(editedNote.images, (item) => item.id), ['old-img', 'new-img'], 'saved images are kept and new ones appended');
assert.deepEqual(Array.from(editedNote.videos, (item) => item.id), ['old-vid', 'new-vid']);
assert.deepEqual(Array.from(editedNote.audios, (item) => item.id), ['old-aud', 'new-aud']);
assert.equal(editedNote.theme, '原主题');
assert.deepEqual(Array.from(editedNote.keywords), ['原词']);
assert.equal(editedNote.keywordsState, 'ready');
assert.equal(editedNote.keywordsManual, false);
assert.equal(editedNote.keywordsStale, false, 'attachment-only edit does not reset or stale keywords');
const unchangedClock = editClock + 100;
const noopEdit = editStore.update(editNoteId, '原始笔记', unchangedClock);
assert.equal(noopEdit.ok, true);
assert.equal(noopEdit.unchanged, true);
assert.equal(findNote(editStore, editNoteId).updatedAt, editClock, 'no-op edit leaves updatedAt untouched');

editClock += 500;
assert.equal(editStore.update(editNoteId, '改后的正文', undefined, {
  images: [{ id: 'extra-img', name: 'extra.png', type: 'image/png', size: 175 }],
}).ok, true);
editedNote = findNote(editStore, editNoteId);
assert.equal(editedNote.text, '改后的正文');
assert.equal(editedNote.updatedAt, editClock);
assert.deepEqual(Array.from(editedNote.images, (item) => item.id), ['old-img', 'new-img', 'extra-img']);
assert.deepEqual(Array.from(editedNote.videos, (item) => item.id), ['old-vid', 'new-vid']);
assert.deepEqual(Array.from(editedNote.audios, (item) => item.id), ['old-aud', 'new-aud']);
assert.equal(editedNote.theme, '', 'text change resets non-manual keywords');
assert.deepEqual(Array.from(editedNote.keywords), []);
assert.equal(editedNote.keywordsState, 'idle');
assert.equal(editedNote.keywordsManual, false);

// Manual keywords become stale when text changes together with new attachments.
editClock += 1000;
assert.equal(editStore.add('手改关键词的笔记').ok, true);
let manualId = null;
for (const note of editStore.getSnapshot().state.notes) if (note.text === '手改关键词的笔记') manualId = note.id;
assert.equal(editStore.saveManualKeywords(manualId, '手改主题', ['手词']).ok, true);
editClock += 500;
assert.equal(editStore.update(manualId, '手改关键词的笔记，正文已改', undefined, {
  audios: [{ id: 'manual-aud', name: 'voice.mp3', type: 'audio/mpeg', size: 100 }],
}).ok, true);
let manualNote = findNote(editStore, manualId);
assert.equal(manualNote.text, '手改关键词的笔记，正文已改');
assert.equal(manualNote.theme, '手改主题');
assert.deepEqual(Array.from(manualNote.keywords), ['手词']);
assert.equal(manualNote.keywordsManual, true);
assert.equal(manualNote.keywordsStale, true, 'manual keywords are marked stale, not overwritten');
assert.equal(manualNote.keywordsState, 'ready');
assert.deepEqual(Array.from(manualNote.audios, (item) => item.id), ['manual-aud']);

// Quota caps apply during edits; excess submissions do not overwrite existing attachments.
const quotaStore = T.createStore(makeStorage(), () => editClock);
assert.equal(quotaStore.add('满配笔记', undefined, [
  { id: 'q1', name: 'q1.png', type: 'image/png', size: 10 },
  { id: 'q2', name: 'q2.png', type: 'image/png', size: 10 },
  { id: 'q3', name: 'q3.png', type: 'image/png', size: 10 },
  { id: 'q4', name: 'q4.png', type: 'image/png', size: 10 },
], [
  { id: 'qv1', name: 'qv1.mp4', type: 'video/mp4', size: 10 },
  { id: 'qv2', name: 'qv2.mp4', type: 'video/mp4', size: 10 },
], [
  { id: 'qa1', name: 'qa1.mp3', type: 'audio/mpeg', size: 10 },
  { id: 'qa2', name: 'qa2.mp3', type: 'audio/mpeg', size: 10 },
]).ok, true);
const quotaId = quotaStore.getSnapshot().state.notes[0].id;
const overflow = quotaStore.update(quotaId, '满配笔记，加一张图', undefined, {
  images: [{ id: 'q5', name: 'q5.png', type: 'image/png', size: 10 }],
  videos: [{ id: 'qv3', name: 'qv3.mp4', type: 'video/mp4', size: 10 }],
  audios: [{ id: 'qa3', name: 'qa3.mp3', type: 'audio/mpeg', size: 10 }],
});
assert.equal(overflow.ok, true);
const quotaNote = findNote(quotaStore, quotaId);
assert.deepEqual(Array.from(quotaNote.images, (item) => item.id), ['q1', 'q2', 'q3', 'q4']);
assert.deepEqual(Array.from(quotaNote.videos, (item) => item.id), ['qv1', 'qv2']);
assert.deepEqual(Array.from(quotaNote.audios, (item) => item.id), ['qa1', 'qa2']);
assert.equal(quotaNote.text, '满配笔记，加一张图');
const quotaOnly = quotaStore.update(quotaId, '满配笔记，加一张图', undefined, {
  images: [{ id: 'q6', name: 'q6.png', type: 'image/png', size: 10 }],
});
assert.equal(quotaOnly.ok, true);
assert.equal(quotaOnly.unchanged, true, 'excess attachment-only edit is a no-op when quotas are full');

// Edit update error branches and failed storage write keep the original note untouched.
assert.equal(editStore.update('missing-note', 'x', undefined, { images: [{ id: 'z', name: 'z.png', type: 'image/png', size: 1 }] }).error, 'missing');
assert.equal(editStore.update(editNoteId, '   ', undefined, { images: [{ id: 'z', name: 'z.png', type: 'image/png', size: 1 }] }).error, 'empty');
const failedEditStorage = makeStorage();
const failedEditStore = T.createStore(failedEditStorage, () => editClock);
assert.equal(failedEditStore.add('写入失败前的笔记', undefined, [
  { id: 'f-old', name: 'f-old.png', type: 'image/png', size: 10 },
]).ok, true);
const failedEditId = failedEditStore.getSnapshot().state.notes[0].id;
const originalSetItem = failedEditStorage.setItem;
failedEditStorage.setItem = function () { throw new Error('quota exceeded'); };
const failedWrite = failedEditStore.update(failedEditId, '新正文', undefined, {
  images: [{ id: 'f-new', name: 'f-new.png', type: 'image/png', size: 20 }],
});
assert.equal(failedWrite.ok, false);
assert.equal(failedWrite.error, 'write');
const afterFailedWrite = findNote(failedEditStore, failedEditId);
assert.equal(afterFailedWrite.text, '写入失败前的笔记');
assert.deepEqual(Array.from(afterFailedWrite.images, (item) => item.id), ['f-old'], 'failed metadata commit does not leave partial attachments');
failedEditStorage.setItem = originalSetItem;

// Edited media and keyword state persist across reloads.
const reopenedEdit = T.createStore(editStorage, () => editClock + 5000);
const reopenedEditedNote = findNote(reopenedEdit, editNoteId);
assert.deepEqual(Array.from(reopenedEditedNote.images, (item) => item.id), ['old-img', 'new-img', 'extra-img']);
assert.deepEqual(Array.from(reopenedEditedNote.videos, (item) => item.id), ['old-vid', 'new-vid']);
assert.deepEqual(Array.from(reopenedEditedNote.audios, (item) => item.id), ['old-aud', 'new-aud']);

// Failed rollback deletions merge into the Retry cleanup queue, and deletion helpers report failure without swallowing it.
const mergedCleanup = T.mergeCleanupIds(['keep', 'dup'], ['dup', 'new', '', null, 'new']);
assert.deepEqual(Array.from(mergedCleanup), ['keep', 'dup', 'new']);
assert.deepEqual(Array.from(T.mergeCleanupIds(undefined, ['a'])), ['a']);
let deletedBatch = null;
const cleanupOk = await T.deleteAttachmentBlobs(['a', 'b', 'a', ''], async function (ids) {
  deletedBatch = ids.slice();
});
assert.equal(cleanupOk.ok, true);
assert.deepEqual(Array.from(cleanupOk.failed), []);
assert.deepEqual(Array.from(deletedBatch), ['a', 'b']);
let skippedDelete = false;
const cleanupEmpty = await T.deleteAttachmentBlobs([], async function () { skippedDelete = true; });
assert.equal(cleanupEmpty.ok, true);
assert.equal(skippedDelete, false, 'empty rollback list does not touch IndexedDB');
let failingBatch = null;
const cleanupFailed = await T.deleteAttachmentBlobs(['x', 'y'], async function (ids) {
  failingBatch = ids.slice();
  throw new Error('quota');
});
assert.equal(cleanupFailed.ok, false);
assert.deepEqual(Array.from(cleanupFailed.failed), ['x', 'y']);
assert.deepEqual(Array.from(failingBatch), ['x', 'y']);

console.log('client tests: ok');
