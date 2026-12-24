import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8');

let registration;
const sandbox = {
  window: { __ModuleLoader__: { load(definition) { registration = definition; } } },
  console,
  btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
  Date,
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
assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale']);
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
assert.equal(parsed.version, 1);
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

console.log('client tests: ok');
