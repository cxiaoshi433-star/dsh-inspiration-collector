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
assert.ok(client.includes('store.add(draft, undefined, metadata)'), 'has a manual save path with optional local images');
assert.ok(client.includes('imageStorePut(') && client.includes('imageStoreGet(') && client.includes('imageStoreDelete('), 'stores image blobs in the local image database');
assert.ok(client.includes('imageSomeIgnored') && client.includes('addImagesTitle'), 'explains image limits and local-only storage');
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

console.log('manifest / static checks: ok');
