import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const exists = (name) => fs.existsSync(path.join(root, name));

const pkg = JSON.parse(read('package.json'));
assert.equal(pkg.name, 'dsh-inspiration-collector');
assert.equal(pkg.license, 'MIT');
assert.equal(pkg.type, 'module');
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
assert.equal(pkg.dsh.client.platform, 'web');
assert.equal(pkg.dsh.client.immediately, true);
assert.ok(pkg.engines.dsh, 'declares the tested DSH range');
for (const target of ['.', './client', './icon', './locale/*.json', './package.json']) {
  assert.ok(pkg.exports[target], `exports ${target}`);
}
for (const file of ['index.js', 'extraction.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'LICENSE', 'README.md', 'README.en.md']) {
  assert.ok(exists(file), `missing ${file}`);
}
assert.ok(pkg.files.includes('extraction.js'), 'extraction helpers are included in the package');
for (const file of fs.readdirSync(path.join(root, 'locale'))) {
  if (!file.endsWith('.json')) continue;
  const locale = JSON.parse(read('locale/' + file));
  assert.ok(locale.meta?.title, `locale ${file} title`);
  assert.ok(locale.meta?.description, `locale ${file} description`);
  assert.ok(!locale.meta.detail, 'README fallback is intentional; no detail preview is declared');
}

const icon = read('icon.svg');
assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="36" height="36" viewBox="0 0 36 36">/);
assert.ok(fs.statSync(path.join(root, 'icon.svg')).size <= 256 * 1024);
assert.ok(!/<script|<style|<foreignObject|<image|\son\w+=/i.test(icon), 'icon is self-contained without scripts');

const client = read('client.js');
assert.ok(!client.includes('@deepseek-ai/dsh-client-ui-primitives'), 'does not import Harness primitives');
assert.ok(!/require\(['"]@deepseek-ai\//.test(client), 'no Harness Client packages are imported as modules');
assert.ok(!/localStorage\.setItem\([^\n]*(audio|recording|pcm|wav)/i.test(client), 'does not persist audio blobs');
assert.ok(client.includes('remote.speech'), 'uses the official speech Remote');
assert.ok(client.includes('store.add(draft, undefined, metadata, videoMetadata, audioMetadata)'), 'has a manual save path with optional local images, video and music');
assert.ok(client.includes('imageStorePut(') && client.includes('imageStoreGet(') && client.includes('imageStoreDelete('), 'stores media blobs in the local media database');
assert.ok(client.includes("const IMAGE_DB_NAME = 'dsh-inspiration-collector.images.v1'") && client.includes("const IMAGE_STORE_NAME = 'images'"), 'keeps the existing IndexedDB database and store names');
assert.ok(client.includes('imageSomeIgnored') && client.includes('addImagesTitle'), 'explains image limits and local-only storage');
assert.ok(client.includes('const MAX_VIDEOS_PER_NOTE = 2;') && client.includes('const MAX_VIDEO_BYTES = 200 * 1024 * 1024;') && client.includes('const MAX_AUDIOS_PER_NOTE = 2;') && client.includes('const MAX_AUDIO_BYTES = 30 * 1024 * 1024;'), 'declares video (2 x 200 MB) and music (2 x 30 MB) limits');
assert.ok(client.includes("const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg']") && client.includes("'audio/mpeg'") && client.includes("'audio/wav'") && client.includes("'audio/ogg'") && client.includes("'audio/mp4'") && client.includes("'audio/aac'") && client.includes("'audio/flac'") && client.includes("'audio/webm'"), 'supports the required video and audio formats');
assert.ok(client.includes('normalizeVideos(raw.videos)') && client.includes('normalizeAudios(raw.audios)'), 'normalizes missing/legacy note media fields');
assert.ok(client.includes('controls: true, preload: \'metadata\'') && client.includes("h('video', {") && client.includes("h('audio', {"), 'renders playable local video and audio controls');
assert.ok(client.includes('videoSomeIgnored') && client.includes('audioSomeIgnored') && client.includes('addVideos') && client.includes('addAudios'), 'has visible video/music controls and rejection copy');
assert.ok(client.includes('attachmentSaveFailed') && client.includes('attachmentSaving') && client.includes('attachmentNeedsText'), 'explains attachment saving and failures');
assert.ok(client.includes('collectAttachmentIds(filtered[index])') && client.includes('collectAttachmentIds: collectAttachmentIds') && client.includes("for (const key of ['images', 'videos', 'audios'])"), 'deletes all attachment blob ids with a note');
assert.ok(client.includes('videos: existing.videos, audios: existing.audios'), 'text import keeps local images, videos and audio for existing notes');
assert.ok(!/localStorage\.setItem\([^\n]*(blob|video|audio)/i.test(client), 'never writes media blobs to localStorage');
assert.ok(client.includes('URL.revokeObjectURL') && client.includes('releasePendingUrls(attachments)'), 'releases pending attachment object URLs');
assert.ok(client.includes("'data-accent': accent.name") && client.includes("'--ic-accent': accent.color") && client.includes('NOTE_PALETTE'), 'assigns each note a stable palette accent via inline CSS variables');
assert.ok(client.includes('function buildNoteAccentMap(notes)') && client.includes('return buildNoteAccentMap(notes); }, [notes]);') && !client.includes('buildNoteAccentMap(filtered)') && client.includes('const accent = accentMap.get(note.id) || noteAccent(note);'), 'assigns distinct palette accents through a full-list accent map independent of filtering');
assert.ok(client.includes('entries.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; })') && client.includes('const candidate = (entry.preferred + step) % size;') && client.includes('if (index === -1) index = entry.preferred;'), 'accent map sorts by id, linear-probes free colours and cycles beyond the palette size');
assert.ok(client.includes('sensevoice-local'), 'selects the local SenseVoice provider');
assert.ok(client.includes('inspirationCollector/extract'), 'mounts the keyword extraction Remote');
assert.ok(client.includes('autoExtract'), 'has the automatic extraction switch');
assert.ok(!client.includes("t('saveHint')"), 'does not use the ambiguous Windows/Command shortcut hint');
assert.ok(client.includes('saveHintWin') && client.includes('saveHintMac'), 'has platform-specific shortcut hints');

const host = read('index.js');
assert.ok(host.includes('ctx.llm.stream'), 'host extraction uses the configured DSH LLM service');
assert.ok(host.includes("reasoningEffort: 'off'"), 'keyword extraction avoids reasoning output');
assert.ok(host.includes('AbortSignal') || host.includes('signal'), 'host extraction is cancellation-aware');
assert.ok(!host.includes('console.log(text'), 'never logs note text');

let loaded;
vm.runInNewContext(client, {
  window: { __ModuleLoader__: { load(definition) { loaded = definition; } } },
  console,
  btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
  Date,
}, { filename: 'client.js' });
assert.equal(loaded.id, pkg.name);
const fakeReact = {
  createElement() { return null; }, useCallback(fn) { return fn; }, useEffect() {},
  useMemo(fn) { return fn(); }, useRef(value) { return { current: value }; },
  useState(value) { return [value, () => {}]; }, useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot(); },
};
const plugin = loaded.factory((name) => {
  assert.equal(name, 'react', 'baseline React is the only browser import');
  return fakeReact;
});
assert.ok(plugin.__testing, 'test hooks exist');
assert.ok(!Object.keys(plugin).some((key) => key === 'default'), 'exports only the client plugin object');

for (const file of ['README.md', 'README.en.md']) {
  const readme = read(file);
  assert.ok(readme.includes('MIT'), `${file} mentions the license`);
  assert.ok(readme.includes('github.com') || readme.includes('GitHub'), `${file} includes repository guidance`);
}

const cssStart = client.indexOf('const CSS = [');
const cssEnd = client.indexOf("].join('\\n');", cssStart);
assert.ok(cssStart !== -1 && cssEnd > cssStart, 'client stylesheet is present');
const css = client.slice(cssStart, cssEnd);
assert.ok(client.includes("const LAYOUT_KEY = 'dsh.inspiration-collector.layout.v1'"), 'layout preference has its own local key');
assert.ok(client.includes('function normalizeLayoutMode(') && client.includes('function readLayoutMode(') && client.includes('function writeLayoutMode(') && client.includes('function resolveLayoutChoice('), 'layout preference helpers exist');
assert.ok(client.includes("'data-layout': layout"), 'list exposes the selected layout');
assert.ok(client.includes("'aria-pressed': layout === 'vertical'") && client.includes("'aria-pressed': layout === 'horizontal'"), 'layout buttons expose pressed state');
assert.ok(client.includes('className: \'ic-layout-switch\', role: \'group\''), 'layout buttons are grouped accessibly');
assert.ok(client.includes("'aria-pressed': active"), 'keyword chips expose their searched state');
assert.ok(client.includes("layoutVertical: '竖向'") && client.includes("layoutHorizontal: '横向'"), 'Chinese layout copy exists');
assert.ok(client.includes("layoutVertical: 'Vertical'") && client.includes("layoutHorizontal: 'Horizontal'"), 'English layout copy exists');
assert.ok(client.includes("layoutSaveFailed: '排版没能保存到本机，已保留当前排版。'") && client.includes("layoutSaveFailed: 'The layout could not be saved on this computer, so the current layout was kept.'"), 'layout save failure copy exists in both languages');
assert.ok(client.includes("flash(t('layoutSaveFailed'), 'error')"), 'a failed layout save is surfaced to the user and does not switch the view');
assert.ok(css.includes('.ic-list[data-layout="horizontal"] .ic-note-top{flex-direction:column;align-items:stretch;gap:8px}') && css.includes('.ic-list[data-layout="horizontal"] .ic-note-side{flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;width:100%;gap:4px 10px}'), 'horizontal cards move time and actions to a full-width row under the keywords');
assert.ok(css.includes("'.ic-note-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 18px}'"), 'vertical cards keep the original header layout');
assert.ok(css.includes('.ic-list[data-layout="horizontal"]') && css.includes('repeat(auto-fit,minmax(min(100%,320px),1fr))'), 'horizontal layout is an adaptive multi-column grid');
assert.ok(css.includes('@media (max-width:680px){.ic-list[data-layout="horizontal"]{grid-template-columns:minmax(0,1fr)}}'), 'horizontal layout falls back to one column on narrow screens');
assert.ok(css.includes('.ic-keyword:hover') && css.includes('.ic-keyword:active') && css.includes('.ic-keyword[aria-pressed="true"]'), 'keyword chips have hover, press and selected styles');
assert.ok(css.includes('.ic-keyword:focus-visible'), 'keyword chips keep a visible keyboard focus style');
const reducedStart = css.indexOf('@media (prefers-reduced-motion:reduce)');
assert.ok(reducedStart !== -1, 'has a reduced-motion block');
const reducedCss = css.slice(reducedStart);
assert.ok(reducedCss.includes('.ic-list[data-layout] .ic-note{animation:none}') && reducedCss.includes('.ic-keyword') && reducedCss.includes('transition:none') && reducedCss.includes('transform:none'), 'reduced motion disables layout and chip animation');
assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(css), 'stylesheet uses theme tokens and color-mix instead of hardcoded colours');
const paletteStart = client.indexOf('const NOTE_PALETTE');
const paletteEnd = client.indexOf(']);', paletteStart);
assert.ok(paletteStart !== -1 && paletteEnd > paletteStart, 'has a checked-in note colour palette');
const paletteBlock = client.slice(paletteStart, paletteEnd);
const paletteColors = paletteBlock.match(/#[0-9a-f]{6}/gi) || [];
assert.ok(paletteColors.length >= 8 && paletteColors.length <= 12, 'note palette has 8-12 colours');
assert.equal(new Set(paletteColors.map((c) => c.toLowerCase())).size, paletteColors.length, 'note palette colours are unique');
const outsidePalette = client.slice(0, paletteStart) + client.slice(paletteEnd);
assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(outsidePalette), 'colour literals are confined to the note palette');
assert.ok(css.includes('var(--ic-accent') && css.includes('linear-gradient(135deg,color-mix(in srgb,var(--ic-accent') && css.includes('.ic-keyword[aria-pressed="true"]{border-color:var(--ic-accent'), 'card palette drives gradients, borders and keyword accent states');
assert.ok(css.includes('.ic-note-video video{') && css.includes('.ic-note-audio audio{') && css.includes('.ic-pending-video-card{') && css.includes('.ic-pending-audio-card{'), 'has layout styles for saved and pending video/music');

assert.ok(client.includes('removeAttachment: function (id, kind, attachmentId)') && client.includes('store.removeAttachment(noteId, kind, attachmentId)') && client.includes('imageStoreDelete([attachmentId])'), 'removes one saved attachment from the note and deletes its local blob');
assert.ok(client.includes("className: 'ic-media-remove'") && client.includes("'aria-expanded': expanded") && client.includes('confirmMediaRef') && client.includes("t('attachmentRemovePrompt'") && client.includes('ic-media-confirm') && client.includes("t('attachmentRemoved')") && client.includes("t('attachmentRemoveFailed')") && client.includes('t(\'cancelEdit\')'), 'saved attachments have keyboard-accessible remove controls with confirmation, cancel and status copy');
assert.ok(css.includes('.ic-media-remove{') && css.includes('.ic-media-confirm{') && css.includes('.ic-saved-media{') && css.includes('.ic-note-audio-head'), 'saved attachment removal controls are styled');
assert.ok(client.includes("className: 'ic-note-images', role: 'group'") && client.includes("className: 'ic-note-videos', role: 'group'") && client.includes("className: 'ic-note-audios', role: 'group'"), 'media groups expose role=group for screen readers');
assert.ok(client.includes("t('attachmentRemoveConfirmName', { name: removingMedia.name })") && client.includes("window.addEventListener('keydown', handleMediaEscape)") && client.includes("window.removeEventListener('keydown', handleMediaEscape)"), 'confirm button names the file and Escape works through a window listener with cleanup');
assert.ok(!/className: 'ic-media-confirm'[\s\S]{0,160}onKeyDown/.test(client), 'confirm bar no longer relies on its own keydown handler');
assert.ok(client.includes('await imageStoreDelete([attachmentId])') && client.includes('attachmentRemovedCleanupFailed') && client.includes('retryAttachmentCleanup') && client.includes('attachmentCleanupRetry') && client.includes('setCleanupIds'), 'honestly reports blob cleanup failure and keeps a retry path');
assert.ok(css.includes('.ic-pending-video-frame{') && css.includes('.ic-pending-video-name{display:block;padding:5px 8px;') && css.includes('background:var(--dsw-alias-bg-layer-2)') && !css.includes('linear-gradient(180deg,transparent,color-mix(in srgb,var(--dsw-alias-label-primary) 42%,transparent))'), 'pending video names sit outside the frame on a solid semantic surface');
assert.ok(reducedCss.includes('.ic-media-remove{transition:none}'), 'reduced motion also covers attachment remove controls');

assert.ok(client.includes('function collectClipboardImages(clipboardData, stamp, prefix)') && client.includes("item.kind !== 'file'") && client.includes('item.getAsFile()') && client.includes('clipboardData.files'), 'reads clipboard image files from items first and falls back to files');
assert.ok(!client.includes('navigator.clipboard'), 'never grabs the global clipboard API');
assert.ok(client.includes("onPaste: function (event) { handlePasteImages('main', event); }") && client.includes("onPaste: function (event) { handlePasteImages('edit', event); }"), 'main and edit textareas handle pasted clipboard images');
assert.ok(client.includes('if (result.chosen.length > 0) event.preventDefault();'), 'only accepted pasted images prevent the default paste so plain text still works');
assert.ok(client.includes("pastedImagePrefix: '粘贴图片'") && client.includes("pastedImagePrefix: 'Pasted image'") && client.includes('function pasteImageStamp(date)') && client.includes('function imageExtensionForType(type)') && client.includes('function clipboardEntryFile(entry)'), 'names unnamed pasted images with a timestamped default in both languages');
assert.ok(client.includes("className: 'ic-edit-attachments', role: 'group', 'aria-label': t('editAttachmentsLabel')") && client.includes('editImageInputRef') && client.includes('editVideoInputRef') && client.includes('editAudioInputRef'), 'edit mode has grouped add-image/video/music controls and separate inputs');
assert.ok(client.includes('disabled: savingEdit || imageCount >= MAX_IMAGES_PER_NOTE') && client.includes('disabled: savingEdit || videoCount >= MAX_VIDEOS_PER_NOTE') && client.includes('disabled: savingEdit || audioCount >= MAX_AUDIOS_PER_NOTE'), 'edit attachment buttons account for saved plus pending attachments');
assert.ok(client.includes("editAttachmentHint: '新附件会在点「保存修改」时随笔记一起保存，只保存在本机。'") && client.includes("editAttachmentHint: 'New attachments are saved with the note when you choose Save changes and stay on this computer.'") && client.includes("const hintKey = scope === 'edit' ? 'editAttachmentHint'"), 'edit attachments explain they save only on Save changes and stay local');
assert.ok(client.includes('function planAttachmentAdd(kind, files, existingCount, pendingCount)') && client.includes('function mediaListEquals(left, right)') && client.includes('update: function (id, text, at, additions)') && client.includes('note.updatedAt + 1') && client.includes('store.update(id, editText, undefined, {'), 'store appends edit attachments, preserves old media and bumps updatedAt');
assert.ok(client.includes('function discardEditPending()') && client.includes('function releasePendingUrls(items)') && client.includes('releasePendingUrls(pendingEditImagesRef.current)') && client.includes('releasePendingUrls(attachments);'), 'discards or releases pending edit attachment object URLs');
assert.ok(client.includes('await deleteStoredAttachments(storedIds)') && client.includes('const droppedIds = attachmentIds.filter') && client.includes('droppedCleanupFailed = !(await deleteStoredAttachments(droppedIds))') && client.includes('clearAttachmentCleanupIds(keptAttachmentIds)'), 'rolls back newly written blobs through the tracked cleanup helper when edit attachment saving fails');
assert.ok(client.includes('savingEditRef.current') && client.includes("disabled: savingEdit || normalizeText(editText) === ''") && client.includes("savingEdit ? t('attachmentSaving') : t('saveEdit')"), 'guards edit saving against double submits and empty text');
assert.ok(css.includes('.ic-edit-attachments{display:flex;align-items:center;flex-wrap:wrap;gap:8px}') && css.includes('.ic-edit-attachments .ic-btn{min-height:32px}'), 'edit attachment controls are styled');
assert.ok(client.includes('planAttachmentAdd: planAttachmentAdd') && client.includes('collectClipboardImages: collectClipboardImages') && client.includes('clipboardEntryFile: clipboardEntryFile') && client.includes('imageExtensionForType: imageExtensionForType') && client.includes('pasteImageStamp: pasteImageStamp'), 'testing hooks expose clipboard and attachment planning helpers');
const readmeZh = read('README.md');
const readmeEn = read('README.en.md');
assert.ok(readmeZh.includes('粘贴') && readmeZh.includes('保存修改') && !readmeZh.includes('暂不支持拖拽/粘贴附件'), 'Chinese README documents pasted images and edit-time attachments');
assert.ok(readmeEn.includes('paste') && readmeEn.includes('Save changes') && !readmeEn.includes('Drag-and-drop or paste-to-attach'), 'English README documents pasted images and edit-time attachments');
assert.ok(client.includes('readOnly: savingDraft') && client.includes('readOnly: savingEdit'), 'main and edit textareas are read-only while their save is in flight');
assert.ok(client.includes('if (!savingDraftRef.current) setDraft(event.target.value)') && client.includes('if (!savingEditRef.current) setEditText(event.target.value)') && client.includes('if (savingEditRef.current) return;') && client.includes('if (!savingDraftRef.current) saveDraft();'), 'input and keydown handlers ignore edits while saving');
assert.ok(client.includes('function mergeCleanupIds(previous, failed)') && client.includes('function deleteAttachmentBlobs(ids, deleteFn)') && client.includes('mergeCleanupIds: mergeCleanupIds') && client.includes('deleteAttachmentBlobs: deleteAttachmentBlobs'), 'cleanup helpers merge failed rollback ids and are exported for tests');
assert.ok(client.includes("attachmentRollbackCleanupFailed: '保存没有成功，原笔记和草稿保留，但本机附件临时文件没清理干净。请点「重试清理」。'") && client.includes("attachmentRollbackCleanupFailed: 'Saving did not succeed. The original note and your draft were kept, but the local attachment temporary files were not cleaned up. Select Retry cleanup.'"), 'save rollback cleanup failure copy exists in both languages');
assert.ok(client.includes("attachmentDroppedCleanupFailed: '笔记已保存，但有附件没有加入（可能超出数量上限），对应的本机附件临时文件也没清理干净。请点「重试清理」。'") && client.includes("attachmentDroppedCleanupFailed: 'The note was saved, but some attachments were not added (possibly over the quota), and their local temporary files were not cleaned up. Select Retry cleanup.'"), 'dropped attachment cleanup failure copy exists in both languages');
assert.ok(client.includes('const cleaned = await deleteStoredAttachments(storedIds)') && client.includes('droppedCleanupFailed = !(await deleteStoredAttachments(droppedIds))') && client.includes("flash(t(cleaned ? 'attachmentSaveFailed' : 'attachmentRollbackCleanupFailed'), 'error')") && client.includes("t(droppedCleanupFailed ? 'attachmentDroppedCleanupFailed' : 'updated')"), 'failed rollback deletions are queued for Retry cleanup and reported honestly for every path');
assert.ok(client.includes('clearAttachmentCleanupIds(keptAttachmentIds)') && client.includes('clearAttachmentCleanupIds(attachments.map(function (item) { return item.id; }))'), 'successful saves clear saved ids from the Retry cleanup queue without clearing failed dropped ids');
assert.ok(read('README.md').includes('重新打开页面') && read('README.md').includes('重试清理') && read('README.en.md').includes('reopen the page') && read('README.en.md').includes('Retry cleanup'), 'READMEs document the retry cleanup queue and its reload limitation');

console.log('manifest / static checks: ok');
