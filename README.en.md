# Inspiration collector · dsh-inspiration-collector

A local-first inspiration inbox for **DeepSeek Harness (DSH)**. When a spark arrives, open Inspiration collector from the left sidebar, type or say it, and it stays on this computer in reverse-chronological order. After saving, DeepSeek extracts one highlighted theme word and a few supporting keywords so each note shows its core at a glance.

GitHub repository: <https://github.com/cxiaoshi433-star/dsh-inspiration-collector>

> [中文 README](README.md)

## What it does

- **Type a note** — a multiline composer. On Windows, hold `Ctrl` and press `Enter` to save, or just click **Save note**.
- **Speak it, check it, then save** — uses DSH's built-in Voice input service, selecting only the on-device `sensevoice-local` provider. The transcript lands in the editable composer; nothing is saved until you confirm.
- **No recording files** — audio is held in memory only for the current transcription. It is never written as a file or attached to a note.
- **Local images** — press **Add images** in the composer to attach up to 4 images per note: JPEG, PNG, WebP, GIF, AVIF or BMP, up to 12 MB each. Images are stored only in local IndexedDB; they are never sent to DeepSeek and never used for keyword extraction or search. Cards show thumbnails; click one to enlarge it. Remove images before saving, or delete the note to remove its images too. Images must be saved together with a sentence of note text.
- **Automatic extraction** — after a note is saved, DeepSeek extracts one theme word or short phrase (about 2–8 Chinese characters) and 0–5 supporting keywords in the background. The count follows the note's length and information density: up to 2 for very short notes, up to 3 for short ones, up to 4 for medium ones, and up to 5 for long ones. It never pads with filler.
- **Clear visual hierarchy** — the theme gets a large, primary-colour heading; supporting keywords appear beneath it as low-contrast chips; the original note follows. Clicking a keyword searches for it. Chips lift subtly with a glow on hover, press and rebound on click, and stay selected while you are searching for that word.
- **Vertical / horizontal layout** — use the toggle at the right of the list meta row to switch between **Vertical** (the default single-column timeline) and **Horizontal** (an adaptive multi-column grid on wide screens that falls back to one column on narrow screens). Horizontal cards move the time and actions to their own full-width row under the keywords so the theme and keywords keep their width. The choice is stored on this computer and survives reloads; reverse-chronological order and all card features stay the same in both modes.
- **Still a timeline** — notes remain in reverse-chronological order. Keywords are not folders or groups and never change the order; they are displayed and searchable.
- **Correctable** — theme and keywords can be edited or cleared, and **Extract again** reruns extraction. Once you edit keywords by hand, later edits to the note text do not overwrite them: the card shows "keywords may be out of date" and lets you extract again or keep your words. Unedited auto keywords refresh automatically when the text changes.
- **Auto keywords switch** — top right of the page. Turning it off stops automatically sending new or edited note text to DeepSeek; the original note still saves and searches as usual, and existing keywords stay. You can still press **Extract now** on a single note. Turning it back on fills pending notes.
- **Failures never lose the note** — extraction never blocks saving. On failure the original stays and the card shows the reason and a Retry action.
- **Find it again** — search the original text, theme word and keywords; filter to one calendar day; filters combine.
- **Take it with you** — export a JSON backup including theme and keywords; import exports from this plugin or the legacy Inspiration Wall. Imports merge by id and never delete existing notes.
- **Legacy migration** — notes left in the old `dsh.inspiration-wall.v1` key are copied once, keeping their original ids, text, `createdAt` and `updatedAt`, with a raw copy stored in `dsh.inspiration-collector.legacy-backup.v1`. The old key is never changed. Legacy notes get keywords when Auto keywords is on, which sends their text to DeepSeek.

## Install

### From GitHub

```powershell
git clone https://github.com/cxiaoshi433-star/dsh-inspiration-collector.git
cd dsh-inspiration-collector
pnpm install
```

Node.js 20+ and access to npm are required. The only runtime dependency is DSH's own `@deepseek-ai/dsh-typert-protocol` (pinned to `0.3.0-rc.5`). There is no build step and no install script. `npm install` also works.

### Add it to DSH

1. Open DSH's **Plugins** page.
2. Use its local-directory install option and select the whole folder containing `package.json`.
3. Make sure **Inspiration collector** is installed and enabled.
4. A speech-bubble-with-spark icon appears in the left sidebar. Click it to open the capture page.

A DSH agent can also use `plugin_manager` `install_bundle` on the local folder. **Run `pnpm install` in that folder first** so the Host extraction service can resolve its protocol dependency.

### Enable voice (optional, required for the full voice feature)

The collector deliberately does **not** build another speech recogniser. It calls DSH's official Voice input plugin. First:

1. Enable DSH's built-in **Voice input** plugin on the Plugins page. Tested DSH version: `0.3.0-rc.5`.
2. Open Inspiration collector and click **Voice to text**. The first use offers to prepare the local speech model (about 241 MB).
3. Click **Prepare local speech** and wait for the verified download to finish. Thereafter recognition runs offline on that computer; audio does not leave it.

The collector explicitly requests `sensevoice-local`; it does not change the global speech provider used in the chat composer. If the official local provider is unavailable, the collector explains that and never silently falls back to cloud recognition.

### DeepSeek requirements for automatic keywords

Automatic extraction uses DSH's configured model service and your current default model. The normal default is `deepseek-account` / `deepseek-flash`. If the default model's provider is not DeepSeek, extraction explains that you should switch back to DeepSeek. **While Auto keywords is on, text of saved or edited notes is sent to DeepSeek for extraction and consumes a small number of model tokens.** Only the note text and a fixed extraction instruction are sent; no audio, timestamp, note id, other notes or conversation. Use the top-right switch to turn it off. When off, newly saved or edited text is not sent automatically.

## Use

1. Click **Inspiration collector** in the left sidebar.
2. Type in the composer, or click **Voice to text**, speak, and click **Stop and transcribe**. Edit the transcript if needed. To add pictures, press **Add images** (you can select several), review the thumbnails, then save. Each picture needs a sentence of note text.
3. Click **Save note**, or on Windows **hold Ctrl and press Enter**. There is no `⌘` hint on Windows. The original note appears immediately; keywords arrive a moment later. Old notes are backfilled automatically.
4. The card shows a large primary-colour theme word and keyword chips. Clicking a chip searches for that word and keeps that chip selected; clicking the same selected chip again clears the keyword search. Search also matches the note and theme. Thumbnails under the note open a larger preview; press `Esc` or click outside the picture to close it.
5. Top right of each note: **Edit keywords**, **Edit**, **Delete**. Keyword editing accepts theme and supporting keywords separated by commas, Chinese enumeration marks or newlines (up to 5). Empty keywords may be saved. Delete needs a second click on **Confirm delete**.
6. After manually editing keywords, changing the note shows "keywords may be out of date" with **Extract again** and **Keep my keywords**. Unedited keywords refresh automatically after a text edit.
7. The **Auto keywords** switch is in the top-right header. **Export backup** / **Import backup** are also there.
8. Next to the note count is the **Vertical / Horizontal** layout toggle, usable with the mouse or keyboard (Tab to focus, then Enter or Space). Narrow windows fall back to a single column in Horizontal mode. With the system "reduce motion" setting on, layout and chip animations are disabled.

## Where the data lives

- Notes live in the current DSH desktop app origin's `localStorage`, still under `dsh.inspiration-collector.v1`; the internal schema is now version 2 and old records get the new fields on load.
- Each note stores its original text, timestamps, `theme`, `keywords`, `keywordsManual`, `keywordsStale`, `keywordsState`, `keywordsError`, and `images` metadata (id, file name, type, size) for local pictures. Records from the previous version only have text and timestamps and receive defaults.
- The auto-extraction switch is stored as `autoExtract` in the same local object.
- The layout preference is stored separately in local `localStorage` under `dsh.inspiration-collector.layout.v1` (`vertical` or `horizontal`). It is not part of note data and is not included in JSON backups; unreadable or unknown values fall back to Vertical; if saving fails, the current layout stays and the page shows “The layout could not be saved on this computer, so the current layout was kept.”
- Image blobs live separately in the current DSH origin's IndexedDB: database `dsh-inspiration-collector.images.v1`, object store `images`. `localStorage` holds only metadata, not image bytes. Images never enter automatic-extraction requests to DeepSeek; keywords still come only from text.
- The legacy source stays under `dsh.inspiration-wall.v1` and is never modified; its raw snapshot is under `dsh.inspiration-collector.legacy-backup.v1`.
- Audio never appears in those locations, in Downloads, or in the Git repository. Extraction requests never include audio.
- **Important:** clearing DSH app data, resetting the profile, or removing the environment can make local notes and images unavailable. This version has no account, cloud sync, or automatic backup. Export a JSON backup regularly. Exports contain real thoughts — keep them safe and out of Git.
- The JSON backup contains note text, theme and keywords but **not image files**. It omits audio, images and the legacy snapshot. Import accepts JSON objects with `app` and `notes` from this collector or the legacy Inspiration Wall. Imported notes without keyword fields are backfilled when Auto keywords is on; when an import updates an existing note with the same id, its text updates but this computer's existing images are kept. A JSON backup cannot restore images on another computer or after clearing local data.
- Deleting a note asks the plugin to delete its image blobs too. A failed cleanup can leave orphaned blobs in the local image database.

## Compatibility and limits

- Verified on Windows, DSH Desktop `0.3.0-rc.5`, official Voice input enabled, default model `deepseek-account` / `deepseek-flash`.
- It is a **global panel inside the DSH window**: no OS-wide shortcut and no separate capture window. It cannot capture while DSH is closed.
- No mobile app, macOS/Linux verification, cross-device sync, multi-user support, or hosted service. Each person uses their own DSH, model and local data; the author receives and hosts nothing.
- No folders, tag-based grouping, reminders, or automatic resurfacing. Keywords are for display and search only; the timeline stays time-ordered. Horizontal layout changes only the card arrangement, never sorting or filtering.
- Voice uses DSH's experimental `remote.speech`; keyword extraction uses DSH's `llm` service and the current DeepSeek default. These interfaces may need adaptation after DSH upgrades. If they fail, typing, timeline, search, export and import still work independently.
- Keyword extraction is a short text-labelling task and does not guarantee ideal wording. When the model is unavailable, timed out, out of quota or signed out, the card shows the reason and a retry action.
- Search is literal, case-insensitive substring matching over the note, theme and keywords. It is not semantic and does not find homophones or misspellings.
- Images can only be removed before saving; after saving, delete the whole note to remove its pictures. Drag-and-drop, paste-to-attach, image-only notes, image backup export and cross-device sync are not supported yet.
- While Auto keywords is on, DeepSeek reads the full text of notes you save or edit. To avoid sending a particular note, turn off Auto keywords before saving it, or just type and use manual search.
- This is a local DSH plugin, not a standalone website or cloud service.

## Develop and verify

Node.js 20+; run `pnpm install` (or `npm install`) first. No build step.

```powershell
node scripts/check.mjs
node scripts/test.mjs
```

- `scripts/check.mjs` validates the manifest, exports, bilingual metadata, icon, client module shape, dependency declaration and safety boundaries.
- `scripts/test.mjs` exercises the data layer, extraction queue and pure extraction helpers in Node `vm`: legacy migration, search across keywords, AI result writes, manual-edit protection, stale prompting, the master switch, failures without automatic retry, at most two concurrent background jobs, aborting in-flight auto jobs when the switch goes off, response sanitising, length tiers, JSON tolerance, WAV format and local-provider selection; it also covers layout preference normalisation, persistence, read/write failure fallback, and keyword selected-state matching.
- Real microphone capture and the desktop UI still need human acceptance. Automatic tests do not replace real microphone permission, visual review, or live transcription.
- Host extraction was exercised with the real DeepSeek path and returned valid JSON; client-side backfill and the desktop UI are recorded separately from the automated tests when verified. When quota or network is unavailable, the card shows an error instead of losing the note.

### Layout

- `index.js` — Host extraction service (`inspirationCollector/extract`) calling the current DeepSeek model through DSH `ctx.llm.stream`; sends only note text.
- `extraction.js` — pure functions: prompt, length tiers, JSON parsing/sanitising, failure messages. No DSH dependency; independently testable.
- `client.js` — browser half: data layer, background extraction queue, import/export, legacy migration, recording and WAV encoding, speech Remote calls, React page and sidebar icon.
- `cordis.patch.yml` — inserts the single `inspiration-collector` bundle row.
- `locale/*.json` — Plugin Manager title and description; in-page copy is in the `zh`/`en` dictionaries inside `client.js`.
- `icon.svg` — original self-contained SVG icon.

## License and acknowledgement

- [MIT License](LICENSE). You may install, use, modify and redistribute it while keeping the copyright and permission notice.
- The small WAV encoder and capture approach were adapted from DSH `0.3.0-rc.5`'s own Voice input plugin (MIT) and rewritten for this plugin's text-only boundary. No other Client package is imported at runtime.
- In-page capture uses standard `MediaRecorder`, Web Audio, and DSH's enabled speech service. The local recognition model is DSH's bundled SenseVoice component; this repository does not redistribute model weights.
- Extraction depends on DSH's `llm` and `agentDefaultModel` services, and `@deepseek-ai/dsh-typert-protocol` (MIT). It calls DeepSeek through the DSH model configuration; this project does not hold your account credentials.

## Status

Version `1.3.0` builds on 1.2.0's local images and automatic keywords, adding vertical/horizontal layout switching, hover/press/selected motion for keyword chips, and a clearer fallback when the layout preference cannot be saved.

- Static checks and unit tests pass. The real Host DeepSeek call returned valid JSON. The two original legacy notes keep their original timestamps.
- After the 1.1.1 fix was loaded in the real DSH app, the client diagnostic read `mounted=true, service=true` and all four existing notes became `keywordsState="ready"` with a theme and keywords. Their text and `updatedAt` stayed the same, and the old key and backup remained intact.
- The image path passed a fake-IndexedDB blob put/get/delete test and a React DOM smoke test (add, remove a pending image, save, show thumbnails, enlarge, close with Escape, delete a note and clean up its image). Mouse clicks/screenshots in the real DSH window and actual visual appearance were not exercised by this agent.
- DSH's `main` and `sidebar.panellist` slots report `inspiration-collector` active.
- Voice reuses the previous verification: local SenseVoice transcribed 9.05 seconds of synthetic Chinese audio correctly. Real microphone permission and browser capture were not exercised by this agent.
- The vertical/horizontal switch and keyword selected state passed a real React DOM smoke test (clicking changes data-layout and the local preference, clicking a selected chip again clears its search, and the existing image save flow still passes); mouse/keyboard interaction and visual acceptance in a real DSH window still need a human check.
- Mouse clicks/screenshots of the desktop UI and macOS/Linux were not exercised by this agent.

Source and updates: <https://github.com/cxiaoshi433-star/dsh-inspiration-collector>
