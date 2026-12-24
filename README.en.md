# Inspiration collector · dsh-inspiration-collector

A local-first inspiration inbox for **DeepSeek Harness (DSH)**. When a spark arrives, open Inspiration collector in the left sidebar, type or speak it, and it stays on your computer in reverse-chronological order. No folders, no AI sorting, no note uploads.

GitHub repository: <https://github.com/cxiaoshi433-star/dsh-inspiration-collector>

> [中文 README](README.md)

## What it does

- **Type it** — a multiline composer; press `Ctrl + Enter` (or `⌘ + Enter`) or click **Save note**.
- **Speak it, edit it, then save it** — uses DSH's built-in **Voice input** service, selecting only the on-device `sensevoice-local` provider. The transcript lands in the editable composer; nothing is saved until you confirm.
- **No recording files** — audio is held in memory only for the current transcription. It is never written as a file or attached to a note.
- **A timeline, not a taxonomy** — newest notes first. No folders, tags, AI summaries, or automatic reminders.
- **Find it again** — literal full-text search over note text, a date filter, and both can be combined.
- **Fix it** — edit any note, or delete with an explicit second confirmation.
- **Take it with you** — export a JSON backup; import JSON from this plugin or the legacy Inspiration Wall. Imports merge by id and never remove an existing note.
- **Legacy migration** — on startup, notes left in `dsh.inspiration-wall.v1` are copied once, keeping their original ids, text, `createdAt` and `updatedAt`. The original key is never changed. A raw copy is stored in `dsh.inspiration-collector.legacy-backup.v1`. Deleted migrated notes do not come back.

## Install

### Grab the repository

```powershell
git clone https://github.com/cxiaoshi433-star/dsh-inspiration-collector.git
cd dsh-inspiration-collector
```

### Add it to DSH

1. Open DSH's **Plugins** page.
2. Use its local-directory install option and select the whole `dsh-inspiration-collector` folder (the one containing `package.json`).
3. Make sure **Inspiration collector** is installed and enabled.
4. A speech-bubble-with-spark icon appears in the left sidebar. Click it to open the capture page.

A DSH agent can also run `plugin_manager` `install_bundle` against this local folder. There is no runtime dependency, build step, or install script.

### Enable voice (optional, but required for the full feature set)

The collector deliberately does **not** build another speech recogniser. It calls DSH's official Voice input Host service. First:

1. Enable DSH's built-in **Voice input** plugin on the Plugins page. The tested DSH version is `0.3.0-rc.5`.
2. Open Inspiration collector and click **Voice to text**. The first use offers to prepare the local speech model (about 241 MB).
3. Click **Prepare local speech** and wait for the verified download to finish. From then on recognition can run offline on that computer; audio does not leave it.

The collector explicitly requests `sensevoice-local`; it **does not change the global speech provider you use in the chat composer**. If the official local provider is unavailable, the collector explains that and never silently falls back to a cloud provider.

## Use

1. Click **Inspiration collector** in the left sidebar.
2. Type in the composer, or click **Voice to text**, speak, and click **Stop and transcribe**. Keep the panel open until the transcript appears; edit it if needed.
3. Click **Save note** or press `Ctrl + Enter` (`⌘ + Enter` on macOS). The new note appears at the top.
4. Search note text, or choose a date to see just that day. **Clear filters** returns to the whole timeline.
5. Use **Edit** or **Delete** on a note. Deletion requires a second click on **Confirm delete**.
6. Use **Export backup** / **Import backup** at the top.

The first voice use asks for microphone permission. If permission is denied, no microphone exists, transcription fails, or the two-minute recording limit is reached, the page explains what happened and preserves the text already typed. Typing is always available. At two minutes the preceding audio is transcribed into the composer so you can continue or save it.

## Where the data lives

- Notes live in the current DSH desktop app origin's `localStorage`, key `dsh.inspiration-collector.v1`.
- The legacy plugin's source lives under `dsh.inspiration-wall.v1` and is never modified.
- The raw legacy snapshot is copied to `dsh.inspiration-collector.legacy-backup.v1` during migration.
- Audio never appears in any of those persistent locations, in the Downloads folder, or in the Git repository.
- **Important:** clearing DSH's app data, resetting the profile, or removing the environment can make local notes unavailable. This version has no account, cloud sync, or automatic backup. Export a backup regularly. The exported JSON contains real thoughts — keep it somewhere safe and do not commit it. Exports do not contain the legacy snapshot or audio. Imports require a JSON object with `app` and `notes` from this collector or the legacy Inspiration Wall.

## Compatibility and limits

- Verified on Windows, DSH Desktop `0.3.0-rc.5`, with official Voice input enabled.
- The first version is a **global panel inside the DSH window**. It has no OS-wide shortcut and no separate always-on-top capture window; supported DSH plugin APIs do not expose those capabilities. It cannot capture while DSH is closed.
- No mobile app, macOS/Linux verification, cross-device sync, multi-user support, or hosted service. Everyone who installs it uses their own DSH, their own speech model, and their own local notes. The author receives no note content and runs no server.
- No categories, tags, folders, AI summaries, reminders, or automatic resurfacing. It is a reverse-chronological list plus text search and a date filter.
- Voice depends on DSH's experimental `remote.speech` interface, available in DSH `0.3.0-rc.5`. If a DSH upgrade renames or moves that interface, typing, timeline, search, export and import remain independent of it; speech may need an update.
- Search is literal, case-insensitive substring matching over the note body. It is not semantic search and does not find homophones or misspellings.
- This is a local DSH plugin, not a standalone website or cloud service.

## Develop and verify

Node.js 20+ is needed for the tests. There are no runtime dependencies and no build step.

```powershell
node scripts/check.mjs
node scripts/test.mjs
```

- `scripts/check.mjs` checks the manifest, exports, bilingual metadata, icon, client-module shape and safety boundaries.
- `scripts/test.mjs` runs the pure data layer in Node's `vm`: legacy migration (timestamp preservation, backup, idempotence, no resurrection after deletion), add/edit/delete, search and date filtering, JSON export/import, WAV wire format, local-provider selection, and no overwrite after an unreadable stored value.
- Microphone capture and the DSH UI still need real desktop acceptance testing. The automated tests do not pretend to replace microphone permission, visual review, or a live transcription test.

## Layout

- `index.js` — empty Host half; registers no model tools and reads no sessions.
- `client.js` — the whole browser half: data store, JSON export/import, legacy migration, recording and WAV encoding, calls to the official speech Remote, React page, sidebar icon.
- `cordis.patch.yml` — inserts the single `inspiration-collector` bundle row.
- `locale/*.json` — Plugin Manager title and description; in-page copy is in the `zh`/`en` dictionaries inside `client.js`.
- `icon.svg` — original self-contained SVG icon.

## License and acknowledgement

- [MIT License](LICENSE). You may install, use, modify and redistribute it while keeping the copyright and permission notice.
- The small WAV encoder and capture approach were adapted from DSH `0.3.0-rc.5`'s own Voice input plugin (MIT) and rewritten for this plugin's text-only boundary. No other Client package is imported at runtime.
- In-page capture uses standard `MediaRecorder`, Web Audio, and DSH's enabled speech service. The local recognition model is DSH's bundled SenseVoice component; this repository does not redistribute model weights.

## Status

The first version is implemented and has been installed and enabled in the current DSH Desktop `0.3.0-rc.5` profile:

- `scripts/check.mjs` and `scripts/test.mjs` pass.
- DSH's `main` and `sidebar.panellist` slots both report `inspiration-collector` active.
- Automatic migration was verified in the real DSH `localStorage`: the two legacy notes kept identical ids, text and timestamps, the original key was untouched, backup hashes match, and there are no duplicates.
- DSH's official speech service was exercised with the local SenseVoice model: after preparing about 241 MB, 9.05 seconds of synthesized Chinese speech produced the correct Chinese text. That test used the official Host transcription interface and the same 16 kHz mono PCM16 WAV format, not the browser microphone path.
- A headless-DOM smoke test with real React covered initial render, manual save, search and clearing, edit, confirm-before-delete, focus return, and the voice-unavailable notice.
- **Not tested:** real mouse clicks/screenshots in the desktop app (the desktop-control approval timed out), real microphone permission and MediaRecorder capture, macOS/Linux. Those are not claimed as accepted.

Source and updates: <https://github.com/cxiaoshi433-star/dsh-inspiration-collector>
