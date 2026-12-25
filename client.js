(function () {
  'use strict';

  window.__ModuleLoader__.load({
    id: 'dsh-inspiration-collector',
    factory(require) {
      const React = require('react');
      const h = React.createElement;
      const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;

      const PANEL_ID = 'inspiration-collector';
      const NS = 'inspirationCollector';
      const STORE_KEY = 'dsh.inspiration-collector.v1';
      const LAYOUT_KEY = 'dsh.inspiration-collector.layout.v1';
      const LEGACY_KEY = 'dsh.inspiration-wall.v1';
      const LEGACY_BACKUP_KEY = 'dsh.inspiration-collector.legacy-backup.v1';
      const LEGACY_APP = 'dsh-inspiration-wall';
      const APP_ID = 'dsh-inspiration-collector';
      const LOCAL_PROVIDER_ID = 'sensevoice-local';
      const MAX_DATE_MS = 8640000000000000;
      const AROUND_THE_SPARK = 'M8 6.5h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H19l-6.5 5v-5H8a4 4 0 0 1-4-4v-12a4 4 0 0 1 4-4Z';
      const SPARK = 'M18 10.3c.8 3.7 2.7 5.6 6.4 6.4-3.7.8-5.6 2.7-6.4 6.4-.8-3.7-2.7-5.6-6.4-6.4 3.7-.8 5.6-2.7 6.4-6.4Z';
      const NOTE_PALETTE = Object.freeze([
        Object.freeze({ name: 'coral', color: '#e8614d' }),
        Object.freeze({ name: 'tangerine', color: '#e8863a' }),
        Object.freeze({ name: 'amber', color: '#c9932d' }),
        Object.freeze({ name: 'jade', color: '#2f9f7a' }),
        Object.freeze({ name: 'teal', color: '#1f9ea0' }),
        Object.freeze({ name: 'lake', color: '#2f8fd6' }),
        Object.freeze({ name: 'indigo', color: '#5568d6' }),
        Object.freeze({ name: 'violet', color: '#7c5cd6' }),
        Object.freeze({ name: 'plum', color: '#a457b8' }),
        Object.freeze({ name: 'rose', color: '#d95f92' }),
      ]);
      const MAX_IMAGES_PER_NOTE = 4;
      const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
      const MAX_VIDEOS_PER_NOTE = 2;
      const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
      const MAX_AUDIOS_PER_NOTE = 2;
      const MAX_AUDIO_BYTES = 30 * 1024 * 1024;
      const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/bmp'];
      const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg'];
      const AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/flac', 'audio/webm'];
      const VIDEO_TYPE_ALIASES = Object.freeze({
        'video/mp4': 'video/mp4',
        'video/webm': 'video/webm',
        'video/ogg': 'video/ogg',
      });
      const AUDIO_TYPE_ALIASES = Object.freeze({
        'audio/mpeg': 'audio/mpeg',
        'audio/mp3': 'audio/mpeg',
        'audio/wav': 'audio/wav',
        'audio/x-wav': 'audio/wav',
        'audio/wave': 'audio/wav',
        'audio/vnd.wave': 'audio/wav',
        'audio/ogg': 'audio/ogg',
        'audio/mp4': 'audio/mp4',
        'audio/x-m4a': 'audio/mp4',
        'audio/m4a': 'audio/mp4',
        'audio/aac': 'audio/aac',
        'audio/flac': 'audio/flac',
        'audio/x-flac': 'audio/flac',
        'audio/webm': 'audio/webm',
      });
      const VIDEO_EXTENSION_TYPES = Object.freeze({
        mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', ogg: 'video/ogg',
      });
      const AUDIO_EXTENSION_TYPES = Object.freeze({
        mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg',
        m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', webm: 'audio/webm',
      });
      const VIDEO_ACCEPT = 'video/mp4,video/webm,video/ogg,.mp4,.webm,.ogv,.ogg';
      const AUDIO_ACCEPT = 'audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/flac,audio/webm,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm';
      const IMAGE_DB_NAME = 'dsh-inspiration-collector.images.v1';
      const IMAGE_STORE_NAME = 'images';

      const zh = {
        nav: '灵感收集器',
        title: '灵感收集器',
        subtitle: '想到就记，按时间找回。',
        placeholder: '此刻的灵感是……',
        save: '记下',
        saveHintWin: '按住 Ctrl，再按回车也可记下 · 笔记只存本机',
        saveHintMac: '按住 ⌘，再按回车也可记下 · 笔记只存本机',
        voiceIdle: '语音转文字',
        voiceStop: '停止并转写',
        voiceCancel: '取消',
        voiceRequesting: '正在请求麦克风权限…',
        voiceRecordingLabel: '正在听写',
        voiceTranscribing: '正在转成文字…',
        voicePreparing: '正在准备本地语音…',
        voiceDownload: '正在下载本地语音模型 {percent}%',
        voiceChecking: '正在检查本地语音模型…',
        voiceLoading: '正在载入本地语音模型…',
        voiceWaking: '正在准备本地语音模型…',
        voiceCancelling: '正在取消本地语音准备…',
        voiceSetup: '首次使用要先准备本地语音模型（约 241 MB）。',
        voiceSetupHint: '下载一次后即可在本机识别；语音只用于这次转写，不会保存音频文件。',
        voicePrepare: '准备本地语音',
        voiceDismiss: '不用了',
        voiceMissing: '没有检测到 DSH 的「语音输入」。请先在「插件」里启用自带的「语音输入」，再试一次；手动打字随时可用。',
        voiceNoLocal: '没有找到本地 SenseVoice 语音服务。请确认 DSH 的「语音输入」已启用，或直接打字。',
        voiceDenied: '没有麦克风权限。请在系统中允许 DSH 使用麦克风，或直接打字。',
        voiceNoDevice: '没有找到可用的麦克风，请检查设备后再试，或直接打字。',
        voiceEmpty: '没有识别到说话内容，请再说一次，或直接打字。',
        voiceInterrupted: '麦克风连接中断，本次语音没有写入。请重试或直接打字。',
        voiceUnsupported: '这个环境无法录音，请直接打字。',
        voiceFailed: '语音没有转成文字：{message}。请重试或直接打字。',
        voiceTooLarge: '这段录音超过了单次转写上限，请分成两次说，或者直接打字。',
        voiceInserted: '已转成文字，检查后点「记下」。',
        voiceLimit: '已到单次 2 分钟上限，前面的内容已转成文字。可以继续补录，或先记下。',
        voicePrepareFailed: '本地语音准备失败：{message}',
        voiceCancelled: '已取消这次语音输入，文字没有被改动。',
        voicePrepareCancelled: '已取消本地语音准备。',
        voiceReady: '本地语音已就绪，可以开始说了。',
        voiceProviderPreparing: '本地语音正在准备，请稍候。',
        voiceErrorInvalid: '这段录音无法识别，请再试一次或直接打字。',
        voiceErrorTimeout: '转写超时，请再试一次或直接打字。',
        voiceErrorUnavailable: '本地语音服务暂时不可用，请再试一次或直接打字。',
        autoExtract: '自动提炼',
        autoExtractHintOn: '自动提炼已开启：只把笔记文字发给 DeepSeek；图片、视频和音乐只存本机，不会发送。',
        autoExtractHintOff: '自动提炼已关闭：原文不会发给 DeepSeek；图片、视频和音乐只存本机。',
        autoExtractTurnedOn: '自动提炼已开启，会为待提炼的笔记补上关键词。',
        autoExtractTurnedOff: '自动提炼已关闭，原文不再发给 DeepSeek。',
        keywordsPending: '正在提炼关键词…',
        keywordsReextracting: '正在重新提炼关键词…',
        keywordsRegenerate: '重新提炼',
        keywordsSearchTitle: '搜索“{word}”',
        keywordsEdit: '改关键词',
        keywordsEditTitle: '手动修改关键词',
        keywordsSave: '保存关键词',
        keywordsThemeLabel: '主题词',
        keywordsThemePlaceholder: '用一个短词概括主题',
        keywordsListLabel: '辅助关键词',
        keywordsListPlaceholder: '用顿号或逗号分开，最多 5 个',
        keywordsTooMany: '辅助关键词最多 5 个。',
        keywordsSaved: '关键词已保存。',
        keywordsEmpty: '还没有关键词',
        keywordsAdd: '添加关键词',
        keywordsNow: '立即提炼',
        keywordsOff: '自动提炼已关闭',
        keywordsFailed: '关键词没提炼出来：{message}',
        keywordsFailedUnknown: '模型暂时不可用，请重试。',
        keywordsRetry: '重试',
        keywordsStale: '原文已改，这些关键词可能过期了。',
        keywordsKeep: '保留我的关键词',
        addImages: '添加图片',
        addImagesTitle: '每条笔记最多 4 张图片，只保存在本机',
        imageNeedsText: '图片会随笔记文字一起保存，请先写一句再点「记下」。',
        imageSomeIgnored: '有 {count} 个文件未添加：仅支持 JPEG、PNG、WebP、GIF、AVIF、BMP，单张不超过 12 MB，每条笔记最多 4 张。',
        imageSaveFailed: '图片没有保存到本机，请再试一次。',
        imageSaving: '正在保存图片…',
        imageLoading: '正在载入图片…',
        imagePendingLabel: '待保存的图片',
        imageRemove: '移除图片 {name}',
        imageOpen: '查看图片 {name}',
        imageAlt: '笔记图片',
        imageUnavailable: '图片暂时无法显示',
        imageUnavailableShort: '图片不可用',
        imageViewerLabel: '图片预览：{name}',
        attachmentNeedsText: '附件会随笔记文字一起保存，请先写一句再点「记下」。',
        editAttachmentHint: '新附件会在点「保存修改」时随笔记一起保存，只保存在本机。',
        editAttachmentsLabel: '给这条笔记添加附件',
        pastedImagePrefix: '粘贴图片',
        attachmentLocalHint: '图片、视频和音乐只保存在本机，不会上传。',
        attachmentSaving: '正在保存附件…',
        attachmentSaveFailed: '附件没有保存到本机，请再试一次。',
        attachmentRollbackCleanupFailed: '保存没有成功，原笔记和草稿保留，但本机附件临时文件没清理干净。请点「重试清理」。',
        attachmentDroppedCleanupFailed: '笔记已保存，但有附件没有加入（可能超出数量上限），对应的本机附件临时文件也没清理干净。请点「重试清理」。',
        attachmentRemoveConfirm: '确认移除',
        attachmentRemoveConfirmName: '确认移除 {name}',
        attachmentRemovePrompt: '移除附件「{name}」？',
        attachmentRemoved: '附件已移除。',
        attachmentRemovedCleanupFailed: '已从笔记移除，但本机附件文件没有清理干净。请点「重试清理」。',
        attachmentCleanupPending: '本机还有 {count} 个附件文件待清理。',
        attachmentCleanupRetry: '重试清理',
        attachmentCleanupDone: '本机附件文件已清理干净。',
        attachmentCleanupStillFailed: '本机附件文件仍未清理干净，请稍后重试或重启 DSH。',
        attachmentRemoveFailed: '附件没能移除，请再试一次。',
        addVideos: '添加视频',
        addVideosTitle: '每条笔记最多 2 个视频，单个不超过 200 MB，只保存在本机',
        videoSomeIgnored: '有 {count} 个视频未添加：仅支持 MP4、WebM、Ogg，单个不超过 200 MB，每条笔记最多 2 个。',
        videoPendingLabel: '待保存的视频',
        videoRemove: '移除视频 {name}',
        videoLabel: '笔记视频',
        videoPlay: '播放视频 {name}',
        videoLoading: '正在载入视频…',
        videoUnavailable: '视频暂时无法播放',
        videoUnavailableShort: '视频不可用',
        addAudios: '添加音乐',
        addAudiosTitle: '每条笔记最多 2 首音乐，单首不超过 30 MB，只保存在本机',
        audioSomeIgnored: '有 {count} 个音频未添加：仅支持 MP3、WAV、OGG、M4A、AAC、FLAC、WebM，单首不超过 30 MB，每条笔记最多 2 首。',
        audioPendingLabel: '待保存的音乐',
        audioRemove: '移除音乐 {name}',
        audioLabel: '笔记音乐',
        audioPlay: '播放音乐 {name}',
        audioLoading: '正在载入音乐…',
        audioUnavailable: '音乐暂时无法播放',
        audioUnavailableShort: '音乐不可用',
        searchPlaceholder: '搜索原文或关键词',
        dateLabel: '按日期筛选',
        clearDate: '清除日期',
        resultCount: '符合条件 {count} 条',
        noteCount: '共 {count} 条 · 按时间倒序',
        layoutLabel: '排版方式',
        layoutVertical: '竖向',
        layoutHorizontal: '横向',
        layoutVerticalTitle: '竖向排版：单列时间线',
        layoutHorizontalTitle: '横向排版：宽屏多列，窄屏自动单列',
        layoutSaveFailed: '排版没能保存到本机，已保留当前排版。',
        emptyTitle: '还没有记录。',
        emptyBody: '写下第一条灵感吧——打字或说话都行。',
        noResultsTitle: '没有符合条件的记录。',
        noResultsBody: '换个关键词，或清除日期筛选。',
        clearFilters: '清除筛选',
        edit: '编辑',
        saveEdit: '保存修改',
        cancelEdit: '取消',
        delete: '删除',
        deleteConfirm: '确认删除',
        edited: '已编辑',
        export: '导出备份',
        import: '导入备份',
        exportSuccess: '备份已导出到下载文件夹。',
        exportEmpty: '还没有可导出的记录。',
        exportFailed: '导出失败：{message}',
        importSuccess: '已合并 {count} 条记录。',
        importSuccessConflicts: '已合并 {count} 条记录；另有 {conflicts} 条同 id 记录时间相同但正文不同，保留了本机现有内容。',
        importConflictOnly: '有 {conflicts} 条同 id 记录时间相同但正文不同，保留了本机现有内容。',
        importNoNew: '没有发现新记录，已跳过重复条目。',
        importFailed: '导入失败：文件不是有效的灵感收集器备份或旧版灵感导出。',
        importReadFailed: '读取文件失败，请再试一次。',
        saved: '已记下。',
        updated: '修改已保存。',
        deleted: '已删除。',
        storageReadError: '读取本机数据失败，没有改动原有存储。请检查本机存储，或先用导出的备份恢复。',
        storageWriteError: '保存失败，记录没有写入。请检查本机存储空间后再试。',
        migrated: '已从旧版「灵感标签墙」迁入 {count} 条记录，并保留原始时间。',
        close: '关闭',
      };

      const en = {
        nav: 'Inspiration collector',
        title: 'Inspiration collector',
        subtitle: 'Catch it now. Find it by time.',
        placeholder: 'What just sparked…',
        save: 'Save note',
        saveHintWin: 'Hold Ctrl and press Enter to save · notes stay on this computer',
        saveHintMac: 'Hold ⌘ and press Return to save · notes stay on this computer',
        voiceIdle: 'Voice to text',
        voiceStop: 'Stop and transcribe',
        voiceCancel: 'Cancel',
        voiceRequesting: 'Asking for microphone permission…',
        voiceRecordingLabel: 'Listening',
        voiceTranscribing: 'Transcribing…',
        voicePreparing: 'Preparing local speech…',
        voiceDownload: 'Downloading the local speech model {percent}%',
        voiceChecking: 'Checking the local speech model…',
        voiceLoading: 'Loading the local speech model…',
        voiceWaking: 'Preparing the local speech model…',
        voiceCancelling: 'Cancelling speech preparation…',
        voiceSetup: 'The local speech model needs a one-time setup (about 241 MB).',
        voiceSetupHint: 'Download it once to recognise speech on this computer. Audio is used only for this transcription and is never saved as a file.',
        voicePrepare: 'Prepare local speech',
        voiceDismiss: 'Not now',
        voiceMissing: 'DeepSeek Harness Voice input was not detected. Enable the built-in Voice input plugin under Plugins and try again; typing always works.',
        voiceNoLocal: 'No local SenseVoice provider was found. Check that the built-in Voice input plugin is enabled, or type instead.',
        voiceDenied: 'Microphone permission was not granted. Allow DeepSeek Harness to use the microphone in system settings, or type instead.',
        voiceNoDevice: 'No working microphone was found. Check the device and try again, or type instead.',
        voiceEmpty: 'No speech was recognised. Try again, or type instead.',
        voiceInterrupted: 'The microphone connection was interrupted and no text was inserted. Try again or type instead.',
        voiceUnsupported: 'Recording is not available in this environment. Please type instead.',
        voiceFailed: 'Speech was not transcribed: {message}. Try again or type instead.',
        voiceTooLarge: 'The recording exceeded the single-transcription limit. Split it into two recordings, or type instead.',
        voiceInserted: 'Transcript inserted. Check it, then press Save note.',
        voiceLimit: 'The 2-minute limit was reached. The preceding speech was transcribed; add more or save it now.',
        voicePrepareFailed: 'Local speech setup failed: {message}',
        voiceCancelled: 'Voice capture was cancelled. Your text was not changed.',
        voicePrepareCancelled: 'Local speech preparation was cancelled.',
        voiceReady: 'Local speech is ready. You can start speaking.',
        voiceProviderPreparing: 'Local speech is being prepared. Please wait.',
        voiceErrorInvalid: 'That recording could not be recognised. Try again or type instead.',
        voiceErrorTimeout: 'Transcription timed out. Try again or type instead.',
        voiceErrorUnavailable: 'The local speech service is temporarily unavailable. Try again or type instead.',
        autoExtract: 'Auto keywords',
        autoExtractHintOn: 'Auto keywords is on: only note text is sent to DeepSeek. Images, videos and music stay on this computer and are never sent.',
        autoExtractHintOff: 'Auto keywords is off: note text is not sent to DeepSeek. Images, videos and music stay on this computer.',
        autoExtractTurnedOn: 'Auto keywords is on. Pending notes will get keywords.',
        autoExtractTurnedOff: 'Auto keywords is off. Note text is no longer sent to DeepSeek.',
        keywordsPending: 'Extracting keywords…',
        keywordsReextracting: 'Re-extracting keywords…',
        keywordsRegenerate: 'Extract again',
        keywordsSearchTitle: 'Search for “{word}”',
        keywordsEdit: 'Edit keywords',
        keywordsEditTitle: 'Edit keywords manually',
        keywordsSave: 'Save keywords',
        keywordsThemeLabel: 'Theme word',
        keywordsThemePlaceholder: 'Sum up the theme in a short phrase',
        keywordsListLabel: 'Supporting keywords',
        keywordsListPlaceholder: 'Separate with commas, up to 5',
        keywordsTooMany: 'Up to 5 supporting keywords.',
        keywordsSaved: 'Keywords saved.',
        keywordsEmpty: 'No keywords yet',
        keywordsAdd: 'Add keywords',
        keywordsNow: 'Extract now',
        keywordsOff: 'Auto keywords is off',
        keywordsFailed: 'Keywords were not extracted: {message}',
        keywordsFailedUnknown: 'The model is temporarily unavailable. Try again.',
        keywordsRetry: 'Retry',
        keywordsStale: 'The note text changed, so these keywords may be out of date.',
        keywordsKeep: 'Keep my keywords',
        addImages: 'Add images',
        addImagesTitle: 'Up to 4 images per note, stored on this computer only',
        imageNeedsText: 'Images are saved together with the note text. Add a sentence, then save.',
        imageSomeIgnored: 'Some files were not added: use JPEG, PNG, WebP, GIF, AVIF or BMP, up to 12 MB each and at most 4 images per note.',
        imageSaveFailed: 'The images were not saved on this computer. Try again.',
        imageSaving: 'Saving images…',
        imageLoading: 'Loading image…',
        imagePendingLabel: 'Images waiting to be saved',
        imageRemove: 'Remove image {name}',
        imageOpen: 'View image {name}',
        imageAlt: 'Note image',
        imageUnavailable: 'This image cannot be displayed right now',
        imageUnavailableShort: 'Image unavailable',
        imageViewerLabel: 'Image preview: {name}',
        attachmentNeedsText: 'Attachments are saved together with the note text. Add a sentence, then save.',
        editAttachmentHint: 'New attachments are saved with the note when you choose Save changes and stay on this computer.',
        editAttachmentsLabel: 'Add attachments to this note',
        pastedImagePrefix: 'Pasted image',
        attachmentLocalHint: 'Images, videos and music stay on this computer and are never uploaded.',
        attachmentSaving: 'Saving attachments…',
        attachmentSaveFailed: 'The attachments were not saved on this computer. Try again.',
        attachmentRollbackCleanupFailed: 'Saving did not succeed. The original note and your draft were kept, but the local attachment temporary files were not cleaned up. Select Retry cleanup.',
        attachmentDroppedCleanupFailed: 'The note was saved, but some attachments were not added (possibly over the quota), and their local temporary files were not cleaned up. Select Retry cleanup.',
        attachmentRemoveConfirm: 'Confirm remove',
        attachmentRemoveConfirmName: 'Confirm remove {name}',
        attachmentRemovePrompt: 'Remove attachment "{name}"?',
        attachmentRemoved: 'Attachment removed.',
        attachmentRemovedCleanupFailed: 'Removed from the note, but the local attachment file could not be cleaned up. Select Retry cleanup.',
        attachmentCleanupPending: '{count} local attachment file(s) still need cleanup.',
        attachmentCleanupRetry: 'Retry cleanup',
        attachmentCleanupDone: 'Local attachment files cleaned up.',
        attachmentCleanupStillFailed: 'Local attachment files are still not cleaned up. Try again later or restart DSH.',
        attachmentRemoveFailed: 'The attachment could not be removed. Try again.',
        addVideos: 'Add video',
        addVideosTitle: 'Up to 2 videos per note, up to 200 MB each, stored on this computer only',
        videoSomeIgnored: 'Some videos were not added: use MP4, WebM or Ogg, up to 200 MB each and at most 2 videos per note.',
        videoPendingLabel: 'Videos waiting to be saved',
        videoRemove: 'Remove video {name}',
        videoLabel: 'Note videos',
        videoPlay: 'Play video {name}',
        videoLoading: 'Loading video…',
        videoUnavailable: 'This video cannot be played right now',
        videoUnavailableShort: 'Video unavailable',
        addAudios: 'Add music',
        addAudiosTitle: 'Up to 2 music tracks per note, up to 30 MB each, stored on this computer only',
        audioSomeIgnored: 'Some tracks were not added: use MP3, WAV, OGG, M4A, AAC, FLAC or WebM, up to 30 MB each and at most 2 tracks per note.',
        audioPendingLabel: 'Music waiting to be saved',
        audioRemove: 'Remove music {name}',
        audioLabel: 'Note music',
        audioPlay: 'Play music {name}',
        audioLoading: 'Loading music…',
        audioUnavailable: 'This track cannot be played right now',
        audioUnavailableShort: 'Music unavailable',
        searchPlaceholder: 'Search notes or keywords',
        dateLabel: 'Filter by date',
        clearDate: 'Clear date',
        resultCount: '{count} matching notes',
        noteCount: '{count} notes · newest first',
        layoutLabel: 'Layout',
        layoutVertical: 'Vertical',
        layoutHorizontal: 'Horizontal',
        layoutVerticalTitle: 'Vertical layout: single-column timeline',
        layoutHorizontalTitle: 'Horizontal layout: multi-column on wide screens, single column on narrow screens',
        layoutSaveFailed: 'The layout could not be saved on this computer, so the current layout was kept.',
        emptyTitle: 'Nothing here yet.',
        emptyBody: 'Write down the first spark — type it or say it.',
        noResultsTitle: 'No notes match these filters.',
        noResultsBody: 'Try another keyword, or clear the date filter.',
        clearFilters: 'Clear filters',
        edit: 'Edit',
        saveEdit: 'Save changes',
        cancelEdit: 'Cancel',
        delete: 'Delete',
        deleteConfirm: 'Confirm delete',
        edited: 'edited',
        export: 'Export backup',
        import: 'Import backup',
        exportSuccess: 'Backup exported to your Downloads folder.',
        exportEmpty: 'There are no notes to export yet.',
        exportFailed: 'Export failed: {message}',
        importSuccess: 'Merged {count} notes.',
        importSuccessConflicts: 'Merged {count} notes; {conflicts} note(s) shared an id and timestamp but had different text, so the local copy was kept.',
        importConflictOnly: '{conflicts} note(s) shared an id and timestamp but had different text, so the local copy was kept.',
        importNoNew: 'No new notes were found; duplicate entries were skipped.',
        importFailed: 'Import failed: this is not a valid Inspiration collector or legacy inspiration export.',
        importReadFailed: 'Could not read the file. Try again.',
        saved: 'Saved.',
        updated: 'Changes saved.',
        deleted: 'Deleted.',
        storageReadError: 'Could not read local data, so the stored copy was left unchanged. Check local storage or restore from a backup.',
        storageWriteError: 'Save failed and nothing was written. Check local storage space and try again.',
        migrated: 'Imported {count} notes from the legacy Inspiration Wall and kept their original timestamps.',
        close: 'Close',
      };

      function formatMessage(template, vars) {
        if (vars === undefined) return template;
        return template.replace(/\{(\w+)\}/g, function (_whole, key) {
          return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : '{' + key + '}';
        });
      }

      function slashFileStamp(date) {
        return date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0');
      }

      function languageTag() {
        try {
          const candidate = (navigator.languages && navigator.languages[0]) || navigator.language || 'en-US';
          return String(candidate).toLowerCase().indexOf('zh') === 0 ? 'zh-CN' : String(candidate);
        } catch (_error) {
          return 'en-US';
        }
      }

      function formatTimestamp(ms) {
        try {
          return new Intl.DateTimeFormat(languageTag(), {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
          }).format(new Date(ms));
        } catch (_error) {
          return new Date(ms).toLocaleString();
        }
      }

      function localDateKey(ms) {
        const d = new Date(ms);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      }

      function formatElapsed(seconds) {
        const total = Math.max(0, Math.floor(seconds));
        return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
      }

      function normalizeText(value) {
        return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '';
      }

      function normalizeLayoutMode(value) {
        return typeof value === 'string' && value.trim().toLowerCase() === 'horizontal' ? 'horizontal' : 'vertical';
      }

      function readLayoutMode(storage) {
        if (!storage || typeof storage.getItem !== 'function') return 'vertical';
        try {
          return normalizeLayoutMode(storage.getItem(LAYOUT_KEY));
        } catch (_error) {
          return 'vertical';
        }
      }

      function writeLayoutMode(storage, mode) {
        const value = normalizeLayoutMode(mode);
        if (!storage || typeof storage.setItem !== 'function') return { ok: false, mode: value, error: 'write' };
        try {
          storage.setItem(LAYOUT_KEY, value);
          return { ok: true, mode: value };
        } catch (_error) {
          return { ok: false, mode: value, error: 'write' };
        }
      }

      function resolveLayoutChoice(storage, currentMode, requestedMode) {
        const current = normalizeLayoutMode(currentMode);
        const next = normalizeLayoutMode(requestedMode);
        if (next === current) return { ok: true, mode: current, changed: false };
        const result = writeLayoutMode(storage, next);
        if (!result.ok) return { ok: false, mode: current, changed: false, error: result.error };
        return { ok: true, mode: next, changed: true };
      }

      function isKeywordActive(query, word) {
        const needle = typeof query === 'string' ? query.trim().toLowerCase() : '';
        const label = typeof word === 'string' ? word.trim().toLowerCase() : '';
        return needle !== '' && needle === label;
      }

      function hashString(value) {
        let hash = 2166136261;
        for (let i = 0; i < value.length; i += 1) {
          hash ^= value.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(36);
      }

      function noteColorIndex(note) {
        const seed = note && typeof note.id === 'string' && note.id !== ''
          ? note.id
          : (note && note.createdAt ? String(note.createdAt) : '');
        return parseInt(hashString(seed), 36) % NOTE_PALETTE.length;
      }

      function noteAccent(note) {
        const index = noteColorIndex(note);
        const entry = NOTE_PALETTE[index];
        return { index: index, name: entry.name, color: entry.color };
      }

      function buildNoteAccentMap(notes) {
        const map = new Map();
        const source = Array.isArray(notes) ? notes : [];
        const seen = new Set();
        const entries = [];
        for (const note of source) {
          if (!note || typeof note !== 'object') continue;
          const id = typeof note.id === 'string' ? note.id : '';
          if (id === '' || seen.has(id)) continue;
          seen.add(id);
          entries.push({ id: id, preferred: noteColorIndex(note) });
        }
        entries.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
        const size = NOTE_PALETTE.length;
        const used = new Array(size).fill(false);
        for (const entry of entries) {
          let index = -1;
          for (let step = 0; step < size; step += 1) {
            const candidate = (entry.preferred + step) % size;
            if (!used[candidate]) { index = candidate; break; }
          }
          if (index === -1) index = entry.preferred;
          else used[index] = true;
          const entryColor = NOTE_PALETTE[index];
          map.set(entry.id, { index: index, name: entryColor.name, color: entryColor.color });
        }
        return map;
      }

      function newId(now) {
        return 'n' + now.toString(36) + Math.random().toString(36).slice(2, 9);
      }

      function finitePositive(value) {
        const number = typeof value === 'number' ? value : Number(value);
        return Number.isFinite(number) && number > 0 ? number : null;
      }

      function newMediaId(kind, now) {
        const prefix = kind === 'video' ? 'v' : kind === 'audio' ? 'a' : 'i';
        return prefix + now.toString(36) + Math.random().toString(36).slice(2, 9);
      }

      function newImageId(now) {
        return newMediaId('image', now);
      }

      function imageTypeSupported(type) {
        return IMAGE_TYPES.indexOf(String(type || '').toLowerCase()) !== -1;
      }

      function mediaExtension(name) {
        const base = String(name || '').toLowerCase();
        const dot = base.lastIndexOf('.');
        if (dot === -1 || dot === base.length - 1) return '';
        return base.slice(dot + 1).replace(/[^a-z0-9]/g, '');
      }

      function normalizeMediaType(kind, type, name) {
        const raw = String(type || '').toLowerCase();
        if (kind === 'image') return imageTypeSupported(raw) ? raw : '';
        const aliases = kind === 'video' ? VIDEO_TYPE_ALIASES : AUDIO_TYPE_ALIASES;
        if (Object.prototype.hasOwnProperty.call(aliases, raw)) return aliases[raw];
        if (raw === '' || raw === 'application/octet-stream') {
          const extensions = kind === 'video' ? VIDEO_EXTENSION_TYPES : AUDIO_EXTENSION_TYPES;
          const ext = mediaExtension(name);
          if (ext !== '' && Object.prototype.hasOwnProperty.call(extensions, ext)) return extensions[ext];
        }
        return '';
      }

      function videoTypeSupported(type, name) {
        return normalizeMediaType('video', type, name) !== '';
      }

      function audioTypeSupported(type, name) {
        return normalizeMediaType('audio', type, name) !== '';
      }

      function normalizeMediaList(value, kind) {
        if (!Array.isArray(value)) return [];
        const maxCount = kind === 'video' ? MAX_VIDEOS_PER_NOTE : kind === 'audio' ? MAX_AUDIOS_PER_NOTE : MAX_IMAGES_PER_NOTE;
        const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : kind === 'audio' ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
        const fallbackName = kind === 'video' ? 'video' : kind === 'audio' ? 'audio' : 'image';
        const out = [];
        const seen = new Set();
        for (const raw of value) {
          if (!raw || typeof raw !== 'object') continue;
          const id = typeof raw.id === 'string' ? raw.id.trim() : '';
          const name = typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name.trim().slice(0, 120) : fallbackName;
          const type = normalizeMediaType(kind, raw.type, name);
          const size = Number(raw.size);
          if (id === '' || id.length > 120 || seen.has(id) || type === '') continue;
          if (!Number.isFinite(size) || size <= 0 || size > maxBytes) continue;
          seen.add(id);
          out.push({ id: id, name: name, type: type, size: size });
          if (out.length >= maxCount) break;
        }
        return out;
      }

      function normalizeImages(value) {
        return normalizeMediaList(value, 'image');
      }

      function normalizeVideos(value) {
        return normalizeMediaList(value, 'video');
      }

      function normalizeAudios(value) {
        return normalizeMediaList(value, 'audio');
      }

      function collectAttachmentIds(note) {
        const ids = [];
        if (!note || typeof note !== 'object') return ids;
        const seen = new Set();
        for (const key of ['images', 'videos', 'audios']) {
          const list = Array.isArray(note[key]) ? note[key] : [];
          for (const item of list) {
            if (!item || typeof item.id !== 'string' || item.id === '' || seen.has(item.id)) continue;
            seen.add(item.id);
            ids.push(item.id);
          }
        }
        return ids;
      }

      function mediaListEquals(left, right) {
        const a = Array.isArray(left) ? left : [];
        const b = Array.isArray(right) ? right : [];
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i += 1) {
          const x = a[i];
          const y = b[i];
          if (!x || !y || x.id !== y.id || x.name !== y.name || x.type !== y.type || x.size !== y.size) return false;
        }
        return true;
      }

      function planAttachmentAdd(kind, files, existingCount, pendingCount) {
        const list = Array.isArray(files) ? files : [];
        const maxCount = kind === 'video' ? MAX_VIDEOS_PER_NOTE : kind === 'audio' ? MAX_AUDIOS_PER_NOTE : MAX_IMAGES_PER_NOTE;
        const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : kind === 'audio' ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
        const valid = list.filter(function (file) {
          if (!file) return false;
          const size = Number(file.size);
          return normalizeMediaType(kind, file.type, file.name) !== '' && Number.isFinite(size) && size > 0 && size <= maxBytes;
        });
        const used = Math.max(0, Number(existingCount) || 0) + Math.max(0, Number(pendingCount) || 0);
        const room = Math.max(0, maxCount - used);
        const chosen = valid.slice(0, room);
        return { chosen: chosen, ignored: list.length - chosen.length };
      }

      function imageExtensionForType(type) {
        const normalized = String(type || '').toLowerCase();
        if (normalized === 'image/jpeg') return 'jpg';
        if (normalized === 'image/png') return 'png';
        if (normalized === 'image/webp') return 'webp';
        if (normalized === 'image/gif') return 'gif';
        if (normalized === 'image/avif') return 'avif';
        if (normalized === 'image/bmp') return 'bmp';
        return '';
      }

      function pasteImageStamp(date) {
        const d = date instanceof Date ? date : new Date(date === undefined ? Date.now() : date);
        const pad = function (value) { return String(value).padStart(2, '0'); };
        return String(d.getFullYear()) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
      }

      function collectClipboardImages(clipboardData, stamp, prefix) {
        if (!clipboardData) return [];
        const entries = [];
        const items = clipboardData.items ? Array.from(clipboardData.items) : [];
        for (const item of items) {
          if (!item || item.kind !== 'file') continue;
          const type = String(item.type || '').toLowerCase();
          if (type.indexOf('image/') !== 0) continue;
          let file = null;
          try {
            file = typeof item.getAsFile === 'function' ? item.getAsFile() : null;
          } catch (_error) {
            file = null;
          }
          if (file) entries.push({ file: file, type: type, originalName: typeof file.name === 'string' ? file.name.trim() : '' });
        }
        if (entries.length === 0 && clipboardData.files) {
          for (const file of Array.from(clipboardData.files)) {
            if (!file) continue;
            const type = String(file.type || '').toLowerCase();
            if (type.indexOf('image/') !== 0) continue;
            entries.push({ file: file, type: type, originalName: typeof file.name === 'string' ? file.name.trim() : '' });
          }
        }
        const label = typeof prefix === 'string' && prefix.trim() !== '' ? prefix.trim() : 'image';
        const mark = stamp === undefined || stamp === null ? '' : String(stamp);
        return entries.map(function (entry, index) {
          let name = entry.originalName;
          if (name === '') {
            const extension = imageExtensionForType(entry.type) || 'png';
            name = label + (mark === '' ? '' : '-' + mark) + (index > 0 ? '-' + (index + 1) : '') + '.' + extension;
          }
          return { file: entry.file, name: name.slice(0, 120), type: entry.type };
        });
      }

      function clipboardEntryFile(entry) {
        const type = normalizeMediaType('image', entry.type, entry.name) || entry.type;
        const source = entry.file;
        if (source && source.name === entry.name && String(source.type || '').toLowerCase() === type) return source;
        if (typeof File === 'function') {
          try {
            return new File([source], entry.name, { type: type, lastModified: Date.now() });
          } catch (_error) {}
        }
        return {
          name: entry.name,
          type: type,
          size: Number(source && source.size) || 0,
          slice: function (start, end, contentType) { return source.slice(start, end, contentType || type); },
        };
      }

      let imageDatabasePromise = null;
      function openImageDatabase() {
        if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB is unavailable'));
        if (imageDatabasePromise === null) {
          imageDatabasePromise = new Promise(function (resolve, reject) {
            let request;
            try {
              request = indexedDB.open(IMAGE_DB_NAME, 1);
            } catch (error) {
              reject(error);
              return;
            }
            request.onupgradeneeded = function () {
              const db = request.result;
              if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) db.createObjectStore(IMAGE_STORE_NAME);
            };
            request.onsuccess = function () {
              const db = request.result;
              db.onversionchange = function () {
                try { db.close(); } catch (_error) {}
                imageDatabasePromise = null;
              };
              resolve(db);
            };
            request.onerror = function () { reject(request.error || new Error('Could not open the image database')); };
            request.onblocked = function () { reject(new Error('The image database is blocked')); };
          });
          imageDatabasePromise.catch(function () { imageDatabasePromise = null; });
        }
        return imageDatabasePromise;
      }

      async function imageStorePut(id, record) {
        const db = await openImageDatabase();
        return new Promise(function (resolve, reject) {
          let transaction;
          try {
            transaction = db.transaction(IMAGE_STORE_NAME, 'readwrite');
            transaction.objectStore(IMAGE_STORE_NAME).put(record, id);
          } catch (error) {
            reject(error);
            return;
          }
          transaction.oncomplete = function () { resolve(); };
          transaction.onerror = function () { reject(transaction.error || new Error('Could not write the image')); };
          transaction.onabort = function () { reject(transaction.error || new Error('The image write was aborted')); };
        });
      }

      async function imageStoreGet(id) {
        const db = await openImageDatabase();
        return new Promise(function (resolve, reject) {
          let request;
          try {
            request = db.transaction(IMAGE_STORE_NAME, 'readonly').objectStore(IMAGE_STORE_NAME).get(id);
          } catch (error) {
            reject(error);
            return;
          }
          request.onsuccess = function () { resolve(request.result || null); };
          request.onerror = function () { reject(request.error || new Error('Could not read the image')); };
        });
      }

      async function imageStoreDelete(ids) {
        if (!Array.isArray(ids) || ids.length === 0) return;
        const db = await openImageDatabase();
        return new Promise(function (resolve, reject) {
          let transaction;
          try {
            transaction = db.transaction(IMAGE_STORE_NAME, 'readwrite');
            const store = transaction.objectStore(IMAGE_STORE_NAME);
            for (const id of ids) store.delete(id);
          } catch (error) {
            reject(error);
            return;
          }
          transaction.oncomplete = function () { resolve(); };
          transaction.onerror = function () { reject(transaction.error || new Error('Could not delete the image')); };
          transaction.onabort = function () { reject(transaction.error || new Error('The image delete was aborted')); };
        });
      }

      function mergeCleanupIds(previous, failed) {
        const next = Array.isArray(previous) ? previous.slice() : [];
        for (const id of Array.isArray(failed) ? failed : []) {
          if (typeof id === 'string' && id !== '' && next.indexOf(id) === -1) next.push(id);
        }
        return next;
      }

      async function deleteAttachmentBlobs(ids, deleteFn) {
        const list = [];
        for (const id of Array.isArray(ids) ? ids : []) {
          if (typeof id === 'string' && id !== '' && list.indexOf(id) === -1) list.push(id);
        }
        if (list.length === 0) return { ok: true, failed: [] };
        const deleter = typeof deleteFn === 'function' ? deleteFn : imageStoreDelete;
        try {
          await deleter(list);
          return { ok: true, failed: [] };
        } catch (_error) {
          return { ok: false, failed: list };
        }
      }

      function normalizePhrase(value, maxLength) {
        if (typeof value !== 'string') return '';
        let text = value.replace(/\s+/g, ' ').trim();
        text = text.replace(/^[\s"'“”‘’`#]+|[\s"'“”‘’`#]+$/g, '');
        text = text.replace(/[。.!！?？,，;；、]+$/g, '');
        const chars = Array.from(text);
        if (chars.length > maxLength) text = chars.slice(0, maxLength).join('');
        return text;
      }

      function normalizeKeywords(value, theme, limit) {
        if (!Array.isArray(value)) return [];
        const out = [];
        const seen = new Set();
        if (theme) seen.add(theme.toLocaleLowerCase());
        for (const raw of value) {
          const word = normalizePhrase(raw, 12);
          if (word === '') continue;
          const key = word.toLocaleLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(word);
          if (out.length >= limit) break;
        }
        return out;
      }

      function defaultKeywordFields() {
        return {
          theme: '',
          keywords: [],
          keywordsManual: false,
          keywordsStale: false,
          keywordsState: 'idle',
          keywordsError: '',
        };
      }

      function normalizeNote(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const text = normalizeText(raw.text);
        if (!text) return null;
        const createdAt = finitePositive(raw.createdAt);
        if (createdAt === null || createdAt > MAX_DATE_MS) return null;
        const updated = finitePositive(raw.updatedAt);
        const id = typeof raw.id === 'string' && raw.id.trim() !== ''
          ? raw.id.trim()
          : 'n' + createdAt.toString(36) + '-' + hashString(text);
        const theme = normalizePhrase(raw.theme, 16);
        const keywords = normalizeKeywords(raw.keywords, theme, 5);
        const images = normalizeImages(raw.images);
        const videos = normalizeVideos(raw.videos);
        const audios = normalizeAudios(raw.audios);
        const manual = raw.keywordsManual === true;
        let state = raw.keywordsState === 'ready' || raw.keywordsState === 'error'
          ? raw.keywordsState
          : (theme !== '' || keywords.length > 0 ? 'ready' : 'idle');
        let error = typeof raw.keywordsError === 'string' ? raw.keywordsError.slice(0, 300) : '';
        if (state === 'error' && !manual && error.indexOf('自动提炼服务还没有准备好') !== -1) {
          state = 'idle';
          error = '';
        }
        return {
          id: id,
          text: text,
          createdAt: createdAt,
          updatedAt: updated === null || updated > MAX_DATE_MS ? createdAt : updated,
          theme: theme,
          keywords: keywords,
          keywordsManual: manual,
          keywordsStale: manual && raw.keywordsStale === true,
          keywordsState: state,
          keywordsError: error,
          images: images,
          videos: videos,
          audios: audios,
        };
      }

      function sortNotes(notes) {
        return notes.slice().sort(function (a, b) {
          return b.createdAt - a.createdAt || b.updatedAt - a.updatedAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
        });
      }

      function emptyState() {
        return { version: 2, notes: [], autoExtract: true, legacyMigrated: false, legacyMigratedAt: null };
      }

      function normalizeState(raw) {
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.notes)) throw new Error('invalid-state');
        const byId = new Map();
        for (const item of raw.notes) {
          const note = normalizeNote(item);
          if (note !== null && !byId.has(note.id)) byId.set(note.id, note);
        }
        return {
          version: 2,
          notes: sortNotes(Array.from(byId.values())),
          autoExtract: raw.autoExtract !== false,
          legacyMigrated: raw.legacyMigrated === true,
          legacyMigratedAt: typeof raw.legacyMigratedAt === 'string' ? raw.legacyMigratedAt : null,
        };
      }

      function readState(storage) {
        const raw = storage.getItem(STORE_KEY);
        if (raw === null || raw === undefined || raw === '') return emptyState();
        return normalizeState(JSON.parse(raw));
      }

      function writeState(storage, state) {
        storage.setItem(STORE_KEY, JSON.stringify(state));
      }

      function migrateLegacy(storage, state) {
        if (state.legacyMigrated) return { state: state, migrated: 0 };
        let raw;
        try { raw = storage.getItem(LEGACY_KEY); } catch (_error) { return { state: state, migrated: 0 }; }
        if (raw === null || raw === undefined || raw === '') return { state: state, migrated: 0 };
        let parsed;
        try { parsed = JSON.parse(raw); } catch (_error) { return { state: state, migrated: 0 }; }
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.notes)) return { state: state, migrated: 0 };
        const byId = new Map(state.notes.map(function (note) { return [note.id, note]; }));
        let migrated = 0;
        for (const item of parsed.notes) {
          const note = normalizeNote(item);
          if (note !== null && !byId.has(note.id)) {
            byId.set(note.id, note);
            migrated += 1;
          }
        }
        try {
          if (storage.getItem(LEGACY_BACKUP_KEY) === null) storage.setItem(LEGACY_BACKUP_KEY, raw);
        } catch (_error) {
          // The legacy key itself is never modified, so the source remains available.
        }
        return {
          state: Object.assign({}, state, {
            version: 2,
            notes: sortNotes(Array.from(byId.values())),
            legacyMigrated: true,
            legacyMigratedAt: new Date().toISOString(),
          }),
          migrated: migrated,
        };
      }

      function createStore(storage, nowFn) {
        const now = typeof nowFn === 'function' ? nowFn : Date.now;
        let initialMigrationCount = 0;
        let migrationConsumed = false;
        let state = emptyState();
        let fatal = false;
        let readError = null;

        try {
          state = readState(storage);
          const migration = migrateLegacy(storage, state);
          if (migration.migrated > 0 || migration.state.legacyMigrated !== state.legacyMigrated) {
            writeState(storage, migration.state);
            state = migration.state;
            initialMigrationCount = migration.migrated;
          }
        } catch (error) {
          fatal = true;
          readError = error instanceof Error ? error.message : String(error);
          state = emptyState();
        }

        let snapshot = { state: state, error: fatal ? 'read' : null, detail: readError };
        const listeners = new Set();

        function notify() {
          for (const listener of Array.from(listeners)) listener();
        }

        function commit(nextState) {
          if (fatal) return { ok: false, error: 'read' };
          try {
            writeState(storage, nextState);
          } catch (error) {
            snapshot = { state: snapshot.state, error: 'write', detail: error instanceof Error ? error.message : String(error) };
            notify();
            return { ok: false, error: 'write' };
          }
          state = nextState;
          snapshot = { state: state, error: null, detail: null };
          notify();
          return { ok: true };
        }

        function snapshotState(overrides) {
          return Object.assign({}, state, { version: 2 }, overrides);
        }

        function changeNote(id, changes) {
          let found = false;
          const notes = state.notes.map(function (note) {
            if (note.id !== id) return note;
            found = true;
            return Object.assign({}, note, changes);
          });
          if (!found) return { ok: false, error: 'missing' };
          return commit(snapshotState({ notes: sortNotes(notes) }));
        }

        return {
          getSnapshot: function () { return snapshot; },
          subscribe: function (listener) {
            listeners.add(listener);
            return function () { listeners.delete(listener); };
          },
          consumeMigrationCount: function () {
            if (migrationConsumed) return 0;
            migrationConsumed = true;
            return initialMigrationCount;
          },
          add: function (text, at, images, videos, audios) {
            const value = normalizeText(text);
            if (!value) return { ok: false, error: 'empty' };
            const createdAt = typeof at === 'number' && Number.isFinite(at) ? at : now();
            const note = Object.assign(defaultKeywordFields(), {
              id: newId(createdAt), text: value, createdAt: createdAt, updatedAt: createdAt,
              images: normalizeImages(images),
              videos: normalizeVideos(videos),
              audios: normalizeAudios(audios),
            });
            return commit(snapshotState({ notes: sortNotes(state.notes.concat(note)) }));
          },
          update: function (id, text, at, additions) {
            const value = normalizeText(text);
            if (!value) return { ok: false, error: 'empty' };
            let found = false;
            let changed = false;
            const updatedAt = Math.max(typeof at === 'number' && Number.isFinite(at) ? at : now(), 1);
            const extra = additions && typeof additions === 'object' ? additions : null;
            const notes = state.notes.map(function (note) {
              if (note.id !== id) return note;
              found = true;
              const textChanged = value !== note.text;
              const previousImages = Array.isArray(note.images) ? note.images : [];
              const previousVideos = Array.isArray(note.videos) ? note.videos : [];
              const previousAudios = Array.isArray(note.audios) ? note.audios : [];
              const nextImages = extra && Array.isArray(extra.images) ? normalizeImages(previousImages.concat(extra.images)) : previousImages;
              const nextVideos = extra && Array.isArray(extra.videos) ? normalizeVideos(previousVideos.concat(extra.videos)) : previousVideos;
              const nextAudios = extra && Array.isArray(extra.audios) ? normalizeAudios(previousAudios.concat(extra.audios)) : previousAudios;
              const attachmentsChanged = !mediaListEquals(previousImages, nextImages) || !mediaListEquals(previousVideos, nextVideos) || !mediaListEquals(previousAudios, nextAudios);
              if (!textChanged && !attachmentsChanged) return note;
              changed = true;
              const next = Object.assign({}, note, {
                text: value,
                updatedAt: Math.max(updatedAt, note.updatedAt + 1),
                images: nextImages,
                videos: nextVideos,
                audios: nextAudios,
              });
              if (textChanged) {
                if (note.keywordsManual) {
                  next.keywordsStale = note.theme !== '' || note.keywords.length > 0;
                  next.keywordsError = '';
                  next.keywordsState = 'ready';
                } else {
                  Object.assign(next, defaultKeywordFields());
                }
              }
              return next;
            });
            if (!found) return { ok: false, error: 'missing' };
            if (!changed) return { ok: true, unchanged: true };
            return commit(snapshotState({ notes: sortNotes(notes) }));
          },
          remove: function (id) {
            const notes = state.notes.filter(function (note) { return note.id !== id; });
            if (notes.length === state.notes.length) return { ok: false, error: 'missing' };
            return commit(snapshotState({ notes: notes }));
          },
          removeAttachment: function (id, kind, attachmentId) {
            const field = kind === 'video' ? 'videos' : kind === 'audio' ? 'audios' : kind === 'image' ? 'images' : '';
            if (field === '' || typeof attachmentId !== 'string' || attachmentId === '') return { ok: false, error: 'invalid' };
            let foundNote = false;
            let foundAttachment = false;
            const notes = state.notes.map(function (note) {
              if (note.id !== id) return note;
              foundNote = true;
              const list = Array.isArray(note[field]) ? note[field] : [];
              const nextList = list.filter(function (item) { return item.id !== attachmentId; });
              if (nextList.length === list.length) return note;
              foundAttachment = true;
              return Object.assign({}, note, { [field]: nextList });
            });
            if (!foundNote) return { ok: false, error: 'missing' };
            if (!foundAttachment) return { ok: false, error: 'missing-attachment' };
            return commit(snapshotState({ notes: sortNotes(notes) }));
          },
          setAutoExtract: function (enabled) {
            const value = enabled !== false;
            if (state.autoExtract === value) return { ok: true, unchanged: true };
            return commit(snapshotState({ autoExtract: value }));
          },
          saveManualKeywords: function (id, theme, keywords) {
            const cleanTheme = normalizePhrase(theme, 16);
            const cleanKeywords = normalizeKeywords(keywords, cleanTheme, 100);
            if (cleanKeywords.length > 5) return { ok: false, error: 'too-many-keywords' };
            return changeNote(id, {
              theme: cleanTheme,
              keywords: cleanKeywords,
              keywordsManual: true,
              keywordsStale: false,
              keywordsState: 'ready',
              keywordsError: '',
            });
          },
          applyAutoKeywords: function (id, sourceText, data) {
            const note = state.notes.find(function (item) { return item.id === id; });
            if (!note || note.text !== sourceText || note.keywordsManual || !state.autoExtract) {
              return { ok: false, error: 'discarded' };
            }
            const theme = normalizePhrase(data && data.theme, 16);
            if (theme === '') return { ok: false, error: 'empty-theme' };
            const keywords = normalizeKeywords(data && data.keywords, theme, 5);
            return changeNote(id, {
              theme: theme,
              keywords: keywords,
              keywordsManual: false,
              keywordsStale: false,
              keywordsState: 'ready',
              keywordsError: '',
            });
          },
          applyRegeneratedKeywords: function (id, sourceText, data) {
            const note = state.notes.find(function (item) { return item.id === id; });
            if (!note || note.text !== sourceText) return { ok: false, error: 'discarded' };
            const theme = normalizePhrase(data && data.theme, 16);
            if (theme === '') return { ok: false, error: 'empty-theme' };
            const keywords = normalizeKeywords(data && data.keywords, theme, 5);
            return changeNote(id, {
              theme: theme,
              keywords: keywords,
              keywordsManual: false,
              keywordsStale: false,
              keywordsState: 'ready',
              keywordsError: '',
            });
          },
          failAutoKeywords: function (id, sourceText, message) {
            const note = state.notes.find(function (item) { return item.id === id; });
            if (!note || note.text !== sourceText || note.keywordsManual || !state.autoExtract) {
              return { ok: false, error: 'discarded' };
            }
            return changeNote(id, {
              keywordsState: 'error',
              keywordsError: typeof message === 'string' ? message.slice(0, 300) : '',
            });
          },
          failRegeneratedKeywords: function (id, sourceText, message) {
            const note = state.notes.find(function (item) { return item.id === id; });
            if (!note || note.text !== sourceText) return { ok: false, error: 'discarded' };
            return changeNote(id, {
              keywordsState: 'error',
              keywordsError: typeof message === 'string' ? message.slice(0, 300) : '',
            });
          },
          keepManualKeywords: function (id) {
            return changeNote(id, { keywordsStale: false, keywordsError: '', keywordsState: 'ready' });
          },
          importJson: function (text) {
            let parsed;
            try { parsed = JSON.parse(text); } catch (_error) { return { ok: false, error: 'parse' }; }
            if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.notes)) return { ok: false, error: 'parse' };
            const app = parsed.app;
            if (app !== APP_ID && app !== LEGACY_APP && app !== 'inspiration-collector') return { ok: false, error: 'parse' };
            const byId = new Map(state.notes.map(function (note) { return [note.id, note]; }));
            let added = 0;
            let updated = 0;
            let conflicts = 0;
            for (const item of parsed.notes) {
              let note = normalizeNote(item);
              if (note === null) continue;
              const existing = byId.get(note.id);
              note = Object.assign({}, note, existing
                ? { images: existing.images, videos: existing.videos, audios: existing.audios }
                : { images: [], videos: [], audios: [] });
              if (existing === undefined) {
                byId.set(note.id, note);
                added += 1;
              } else if (note.updatedAt > existing.updatedAt) {
                byId.set(note.id, note);
                updated += 1;
              } else if (note.updatedAt === existing.updatedAt && note.text !== existing.text) {
                conflicts += 1;
              }
            }
            const count = added + updated;
            if (count === 0) return { ok: true, count: 0, added: 0, updated: 0, conflicts: conflicts };
            const result = commit(snapshotState({ notes: sortNotes(Array.from(byId.values())) }));
            return result.ok ? { ok: true, count: count, added: added, updated: updated, conflicts: conflicts } : result;
          },
          exportJson: function () {
            if (fatal) return { ok: false, error: 'read' };
            return {
              ok: true,
              json: JSON.stringify({
                app: APP_ID,
                version: 2,
                exportedAt: new Date().toISOString(),
                autoExtract: state.autoExtract,
                notes: sortNotes(state.notes).map(function (note) {
                  return {
                    id: note.id, text: note.text, createdAt: note.createdAt, updatedAt: note.updatedAt,
                    theme: note.theme, keywords: note.keywords, keywordsManual: note.keywordsManual,
                    keywordsStale: note.keywordsStale, keywordsState: note.keywordsState, keywordsError: note.keywordsError,
                  };
                }),
              }, null, 2),
            };
          },
        };
      }

      function filterNotes(notes, query, date) {
        const needle = query.trim().toLowerCase();
        return notes.filter(function (note) {
          const haystack = (note.text + '\n' + (note.theme || '') + '\n' + (note.keywords || []).join('\n')).toLowerCase();
          if (needle !== '' && haystack.indexOf(needle) === -1) return false;
          if (date !== '' && localDateKey(note.createdAt) !== date) return false;
          return true;
        });
      }

      function pickLocalProvider(catalog) {
        if (!catalog || !Array.isArray(catalog.providers)) return undefined;
        return catalog.providers.find(function (provider) {
          return provider.id === LOCAL_PROVIDER_ID && provider.location === 'host-local';
        });
      }

      function canRecordPhase(phase) {
        return phase === 'ready' || phase === 'standby' || phase === 'waking';
      }

      function isPreparingPhase(phase) {
        return phase === 'downloading' || phase === 'checking' || phase === 'loading' || phase === 'waking' || phase === 'cancelling';
      }

      class RecordingError extends Error {
        constructor(kind) {
          super(kind);
          this.name = 'RecordingError';
          this.kind = kind;
        }
      }

      function encodeWave(samples) {
        const bytes = new Uint8Array(44 + samples.length * 2);
        const view = new DataView(bytes.buffer);
        const text = function (at, value) {
          for (let i = 0; i < value.length; i += 1) bytes[at + i] = value.charCodeAt(i);
        };
        text(0, 'RIFF');
        view.setUint32(4, bytes.length - 8, true);
        text(8, 'WAVE');
        text(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, 16000, true);
        view.setUint32(28, 32000, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        text(36, 'data');
        view.setUint32(40, samples.length * 2, true);
        for (let i = 0; i < samples.length; i += 1) {
          const value = Math.max(-1, Math.min(1, samples[i]));
          view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
        }
        return bytes;
      }

      function audioBase64(bytes) {
        let text = '';
        for (let i = 0; i < bytes.length; i += 8192) {
          text += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        }
        return btoa(text);
      }

      class Recording {
        constructor(deviceId) {
          this.deviceId = typeof deviceId === 'string' ? deviceId : '';
          this.stream = undefined;
          this.recorder = undefined;
          this.context = undefined;
          this.chunks = [];
          this.lifetime = new AbortController();
          this.disposal = undefined;
          this.resolveDisposal = undefined;
          this.rejectDisposal = undefined;
        }

        async preview(onError) {
          const devices = navigator && navigator.mediaDevices;
          if (!devices) throw new RecordingError('unavailable');
          let stream;
          try {
            const audioOptions = { echoCancellation: true, noiseSuppression: true };
            if (this.deviceId !== '') audioOptions.deviceId = { exact: this.deviceId };
            stream = await devices.getUserMedia({ audio: audioOptions, video: false });
          } catch (error) {
            if (error instanceof DOMException) {
              if (error.name === 'NotAllowedError') throw new RecordingError('permission');
              if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') throw new RecordingError('deviceMissing');
            }
            throw error;
          }
          if (this.lifetime.signal.aborted) {
            stream.getTracks().forEach(function (track) { track.stop(); });
            throw new RecordingError('cancelled');
          }
          this.stream = stream;
          try {
            this.context = new AudioContext();
            this.analyser = this.context.createAnalyser();
            this.context.createMediaStreamSource(stream).connect(this.analyser);
            for (const track of stream.getTracks()) {
              track.addEventListener('ended', () => { this.interrupted(onError); }, { signal: this.lifetime.signal });
            }
          } catch (error) {
            await this.dispose();
            throw error;
          }
        }

        async start(onError) {
          if (typeof MediaRecorder === 'undefined') throw new RecordingError('unavailable');
          await this.preview(onError);
          if (this.lifetime.signal.aborted) throw new RecordingError('cancelled');
          try {
            this.recorder = new MediaRecorder(this.stream);
            this.recorder.ondataavailable = (event) => {
              if (!this.lifetime.signal.aborted && event.data.size > 0) this.chunks.push(event.data);
            };
            this.recorder.onerror = () => { this.interrupted(onError); };
            this.recorder.start();
          } catch (error) {
            await this.dispose();
            throw error;
          }
        }

        interrupted(onError) {
          if (this.lifetime.signal.aborted) return;
          void this.dispose().catch(function () {});
          try { if (typeof onError === 'function') onError(new RecordingError('interrupted')); } catch (_error) {}
        }

        async stop(maxDurationSeconds) {
          const recorder = this.recorder;
          const context = this.context;
          if (!recorder || !context || recorder.state !== 'recording') {
            await this.dispose();
            throw new RecordingError('empty');
          }
          try {
            await new Promise(function (resolve, reject) {
              recorder.onstop = function () { resolve(); };
              recorder.onerror = function () { reject(new RecordingError('empty')); };
              recorder.stop();
            });
            if (this.stream) this.stream.getTracks().forEach(function (track) { track.stop(); });
            this.lifetime.signal.throwIfAborted();
            const blob = new Blob(this.chunks, { type: recorder.mimeType });
            if (blob.size === 0) throw new RecordingError('empty');
            const decoded = await context.decodeAudioData(await blob.arrayBuffer());
            this.lifetime.signal.throwIfAborted();
            const duration = Math.max(1, Math.floor(Math.min(decoded.duration, maxDurationSeconds) * 16000));
            const offline = new OfflineAudioContext(1, duration, 16000);
            const source = offline.createBufferSource();
            source.buffer = decoded;
            source.connect(offline.destination);
            source.start();
            const resampled = await offline.startRendering();
            this.lifetime.signal.throwIfAborted();
            return encodeWave(resampled.getChannelData(0));
          } finally {
            await this.dispose();
          }
        }

        dispose() {
          if (this.disposal === undefined) {
            this.disposal = new Promise((resolve, reject) => {
              this.resolveDisposal = resolve;
              this.rejectDisposal = reject;
            });
            this.release().then(this.resolveDisposal, this.rejectDisposal);
          }
          return this.disposal;
        }

        async release() {
          this.lifetime.abort(new RecordingError('cancelled'));
          if (this.recorder && this.recorder.state === 'recording') {
            try { this.recorder.stop(); } catch (_error) {}
          }
          if (this.stream) this.stream.getTracks().forEach(function (track) { track.stop(); });
          this.stream = undefined;
          const context = this.context;
          this.context = undefined;
          this.recorder = undefined;
          this.analyser = undefined;
          this.chunks = [];
          if (context && context.state !== 'closed') await context.close();
        }
      }

      function recordingErrorMessage(failure, t) {
        const kind = failure && failure.kind;
        if (kind === 'permission') return t('voiceDenied');
        if (kind === 'deviceMissing') return t('voiceNoDevice');
        if (kind === 'empty') return t('voiceEmpty');
        if (kind === 'interrupted') return t('voiceInterrupted');
        if (kind === 'unavailable') return t('voiceUnsupported');
        if (kind === 'cancelled') return null;
        return t('voiceFailed', { message: failure && failure.message ? failure.message : String(failure) });
      }

      function speechFailureMessage(error, t) {
        const code = error && error.code;
        const detailCode = error && error.details && error.details.code;
        if (detailCode === 'invalid-audio') return t('voiceErrorInvalid');
        if (detailCode === 'timeout') return t('voiceErrorTimeout');
        if (detailCode === 'service-unavailable' || detailCode === 'service-error' || code === 'service-unavailable') return t('voiceErrorUnavailable');
        if (error && error.kind === 'permission') return t('voiceDenied');
        const message = error && error.message ? error.message : (code || (detailCode ? detailCode : ''));
        return t('voiceFailed', { message: message || 'unknown error' });
      }

      const CSS = [
        '.ic-root{display:flex;flex:1;flex-direction:column;min-height:0;min-width:0;overflow-y:auto;background-color:var(--dsw-alias-bg-base);background-image:radial-gradient(900px 320px at 10% -10%,color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent),transparent 65%),radial-gradient(760px 280px at 92% 0%,color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,transparent),transparent 62%);color:var(--dsw-alias-label-primary);font-family:inherit}',
        '.ic-shell{width:100%;max-width:860px;margin:0 auto;padding:34px 28px 72px;box-sizing:border-box}',
        '.ic-header{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin-bottom:22px}',
        '.ic-heading{display:flex;align-items:center;gap:12px;min-width:0}',
        '.ic-mark{display:grid;place-items:center;flex:0 0 auto;width:44px;height:44px;border-radius:13px;color:var(--dsw-alias-brand-primary);background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent),color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent));box-shadow:0 6px 16px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}',
        '.ic-title{margin:0;font-size:24px;line-height:1.25;font-weight:650;letter-spacing:-0.02em}',
        '.ic-subtitle{margin:4px 0 0;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-secondary)}',
        '.ic-header-actions{display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-end;gap:8px}',
        '.ic-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:550;line-height:1;white-space:nowrap;cursor:pointer;transition:background .14s ease,border-color .14s ease,color .14s ease}',
        '.ic-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}',
        '.ic-btn:focus-visible,.ic-link:focus-visible,.ic-composer textarea:focus-visible,.ic-toolbar input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
        '.ic-btn:disabled{opacity:.48;cursor:default}',
        '.ic-btn-small{min-height:32px;padding:0 11px;font-size:12px}',
        '.ic-btn-primary{border-color:var(--dsw-alias-brand-primary);background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1)));color:var(--dsw-alias-brand-primary);font-weight:650;box-shadow:0 2px 8px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}',
        '.ic-btn-primary:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,var(--dsw-alias-bg-layer-1))}',
        '.ic-btn-stop{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 42%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}',
        '.ic-composer{padding:14px 16px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:18px;background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 96%,var(--dsw-alias-brand-primary)),var(--dsw-alias-bg-layer-1));box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);transition:border-color .16s ease,box-shadow .16s ease}',
        '.ic-composer:focus-within{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-border-l1));box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}',
        '.ic-composer textarea{display:block;width:100%;min-height:108px;max-height:300px;resize:vertical;padding:2px 2px 12px;box-sizing:border-box;border:0;outline:0;border-radius:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:16px;line-height:1.65}',
        '.ic-composer textarea::placeholder{color:var(--dsw-alias-label-tertiary)}',
        '.ic-composer textarea:focus-visible{outline-offset:0}',
        '.ic-composer-footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 14px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1)}',
        '.ic-hint{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
        '.ic-footer-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
        '.ic-message{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-top:12px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.55}',
        '.ic-message[data-tone="success"]{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-success-primary)}',
        '.ic-message[data-tone="warning"]{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 11%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-warn-primary)}',
        '.ic-message[data-tone="error"]{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}',
        '.ic-message .ic-link{flex:0 0 auto}',
        '.ic-link{padding:0;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:inherit;font-weight:550;line-height:inherit;cursor:pointer;text-underline-offset:3px}',
        '.ic-link:hover{text-decoration:underline}',
        '.ic-link:disabled{opacity:.48;cursor:default}',
        '.ic-quiet{color:var(--dsw-alias-label-tertiary)}',
        '.ic-voice-panel{display:flex;flex-direction:column;gap:8px;margin-bottom:10px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.55}',
        '.ic-voice-panel[data-tone="error"]{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-error-primary)}',
        '.ic-voice-row{display:flex;align-items:center;justify-content:space-between;gap:12px}',
        '.ic-voice-status{display:flex;align-items:center;gap:9px;min-width:0}',
        '.ic-dot{display:inline-block;flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-brand-primary)}',
        '.ic-dot[data-pulse="true"]{animation:ic-pulse 1.2s ease-in-out infinite}',
        '.ic-voice-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
        '.ic-setup-title{color:var(--dsw-alias-label-primary);font-weight:600}',
        '.ic-progress{height:5px;overflow:hidden;border-radius:999px;background:var(--dsw-alias-bg-base)}',
        '.ic-progress>span{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .3s ease}',
        '.ic-progress>span[data-indeterminate="true"]{width:36%;animation:ic-slide 1.3s ease-in-out infinite}',
        '@keyframes ic-pulse{0%,100%{opacity:.35}50%{opacity:1}}',
        '@keyframes ic-slide{0%{transform:translateX(-110%)}100%{transform:translateX(310%)}}',
        '.ic-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:22px}',
        '.ic-search{position:relative;flex:1 1 250px;min-width:0}',
        '.ic-search svg{position:absolute;left:12px;top:50%;width:16px;height:16px;transform:translateY(-50%);color:var(--dsw-alias-label-tertiary);pointer-events:none}',
        '.ic-toolbar input{box-sizing:border-box;height:40px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px}',
        '.ic-toolbar input:hover{border-color:var(--dsw-alias-border-l2)}',
        '.ic-toolbar input::placeholder{color:var(--dsw-alias-label-tertiary)}',
        '.ic-search input{width:100%;padding:0 12px 0 36px}',
        '.ic-date-box{display:flex;align-items:center;gap:7px;flex:0 0 auto}',
        '.ic-date-box input{width:152px;padding:0 9px}',
        '.ic-toolbar-meta{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 12px;margin:14px 3px 9px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
        '.ic-toolbar-meta-actions{display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-end;gap:10px}',
        '.ic-layout-switch{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,var(--dsw-alias-border-l1));border-radius:9px;background:var(--dsw-alias-bg-layer-1)}',
        '.ic-layout-btn{display:inline-flex;align-items:center;justify-content:center;min-height:24px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:550;line-height:1;white-space:nowrap;cursor:pointer;transition:background .14s ease,color .14s ease,box-shadow .14s ease}',
        '.ic-layout-btn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
        '.ic-layout-btn[aria-pressed="true"]{background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,var(--dsw-alias-bg-layer-1)),color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-layer-1)));color:var(--dsw-alias-brand-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,transparent)}',
        '.ic-layout-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
        '.ic-list{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:11px}',
        '.ic-list[data-layout="horizontal"]{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px}',
        '.ic-list[data-layout="vertical"] .ic-note{animation:ic-layout-vertical .18s ease-out}',
        '.ic-list[data-layout="horizontal"] .ic-note{animation:ic-layout-horizontal .2s ease-out}',
        '@keyframes ic-layout-vertical{from{opacity:.001;transform:translateY(2px)}to{opacity:1;transform:none}}',
        '@keyframes ic-layout-horizontal{from{opacity:.001;transform:translateY(4px)}to{opacity:1;transform:none}}',
        '.ic-note{position:relative;min-width:0;padding:15px 18px 14px;border:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 24%,var(--dsw-alias-border-l1));border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 10%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 46%,color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 5%,var(--dsw-alias-bg-layer-1)));box-shadow:0 1px 2px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 8%,transparent);transition:border-color .16s ease,background .18s ease,box-shadow .18s ease}',
        '.ic-note::before{content:"";position:absolute;left:16px;right:16px;top:0;height:2px;border-radius:0 0 2px 2px;background:linear-gradient(90deg,var(--ic-accent,var(--dsw-alias-brand-primary)),transparent);opacity:.78;pointer-events:none}',
        '.ic-note:hover{border-color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 46%,var(--dsw-alias-border-l1));box-shadow:0 8px 22px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 12%,transparent)}',
        '.ic-note-meta{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 14px}',
        '.ic-note-time{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
        '.ic-note-time small{margin-left:7px;font-size:11px;color:var(--dsw-alias-label-tertiary)}',
        '.ic-note-actions{display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-end;gap:4px}',
        '.ic-note-actions .ic-link{font-size:12px;color:var(--dsw-alias-label-tertiary);font-weight:500}',
        '.ic-note-actions .ic-link:hover{color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 48%,var(--dsw-alias-label-primary))}',
        '.ic-note-actions .ic-link.ic-danger:hover{color:var(--dsw-alias-state-error-primary)}',
        '.ic-note-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 18px}',
        '.ic-note-keywords{flex:1 1 auto;min-width:0}',
        '.ic-note-side{display:flex;flex:0 0 auto;flex-direction:column;align-items:flex-end;gap:5px}',
        '.ic-list[data-layout="horizontal"] .ic-note-top{flex-direction:column;align-items:stretch;gap:8px}',
        '.ic-list[data-layout="horizontal"] .ic-note-keywords{flex:0 0 auto;width:100%}',
        '.ic-list[data-layout="horizontal"] .ic-note-side{flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;width:100%;gap:4px 10px}',
        '.ic-list[data-layout="horizontal"] .ic-note-actions{justify-content:flex-start}',
        '.ic-theme{margin:0;font-size:20px;line-height:1.35;font-weight:700;letter-spacing:-0.015em;color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 44%,var(--dsw-alias-label-primary));overflow-wrap:anywhere}',
        '.ic-keywords{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}',
        '.ic-keyword{position:relative;overflow:hidden;display:inline-flex;align-items:center;min-height:24px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1.2;cursor:pointer;transition:transform .18s cubic-bezier(.34,1.56,.64,1),border-color .14s ease,color .14s ease,background .14s ease,box-shadow .18s ease}',
        '.ic-keyword::after{content:"";position:absolute;inset:-40%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 26%,transparent) 0%,transparent 62%);opacity:0;transform:scale(.35);pointer-events:none}',
        '.ic-keyword:hover{border-color:var(--ic-accent,var(--dsw-alias-brand-primary));background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 11%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);transform:translateY(-1px);box-shadow:0 3px 10px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 18%,transparent)}',
        '.ic-keyword:active{transform:translateY(0) scale(.95);box-shadow:0 1px 4px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 14%,transparent);transition-duration:.06s}',
        '.ic-keyword:active::after{animation:ic-keyword-wave .32s ease-out}',
        '.ic-keyword[aria-pressed="true"]{border-color:var(--ic-accent,var(--dsw-alias-brand-primary));background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 18%,var(--dsw-alias-bg-layer-1));color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 44%,var(--dsw-alias-label-primary));box-shadow:0 0 0 1px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 28%,transparent)}',
        '.ic-keyword[aria-pressed="true"]:hover{border-color:var(--ic-accent,var(--dsw-alias-brand-primary));background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 23%,var(--dsw-alias-bg-layer-1));color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 44%,var(--dsw-alias-label-primary));box-shadow:0 3px 10px color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 22%,transparent)}',
        '.ic-keyword:focus-visible,.ic-kw-input:focus-visible,.ic-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
        '.ic-keyword:focus-visible{box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}',
        '@keyframes ic-keyword-wave{0%{opacity:.65;transform:scale(.35)}100%{opacity:0;transform:scale(1.1)}}',
        '.ic-kw-state{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;min-height:26px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
        '.ic-kw-state[data-tone="error"]{color:var(--dsw-alias-state-error-primary)}',
        '.ic-kw-state[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary)}',
        '.ic-kw-state+.ic-keywords{margin-top:5px}',
        '.ic-kw-state .ic-link{font-size:12px}',
        '.ic-kw-alert{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:6px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,var(--dsw-alias-border-l1));border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,var(--dsw-alias-bg-layer-1));font-size:12px;line-height:1.5;color:var(--dsw-alias-state-warn-primary)}',
        '.ic-kw-loading{display:inline-flex;align-items:center;gap:7px}',
        '.ic-kw-editor{display:flex;flex-direction:column;gap:9px;width:100%;padding-top:2px}',
        '.ic-kw-field{display:flex;flex-direction:column;gap:4px;font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary)}',
        '.ic-kw-input{display:block;width:100%;box-sizing:border-box;min-height:36px;padding:6px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:1.4}',
        '.ic-kw-input::placeholder{color:var(--dsw-alias-label-tertiary)}',
        '.ic-kw-editor .ic-edit-footer{justify-content:flex-start}',
        '.ic-kw-editor .ic-kw-save{margin-left:auto}',
        '.ic-kw-error{padding:7px 9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l1));border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.5}',
        '.ic-switch{display:inline-flex;align-items:center;gap:7px;min-height:32px;padding:0 5px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer}',
        '.ic-switch:hover{color:var(--dsw-alias-label-primary)}',
        '.ic-switch-track{position:relative;display:inline-block;width:30px;height:18px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);transition:background .14s ease,border-color .14s ease}',
        '.ic-switch-thumb{position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-tertiary);transition:transform .14s ease,background .14s ease}',
        '.ic-switch[aria-checked="true"] .ic-switch-track{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary)}',
        '.ic-switch[aria-checked="true"] .ic-switch-thumb{transform:translateX(12px);background:var(--dsw-alias-bg-base)}',
        '.ic-hint-stack{display:flex;flex-direction:column;gap:2px;min-width:0}',
        '.ic-ai-hint{color:var(--dsw-alias-label-tertiary)}',
        '.ic-note-text{margin:11px 0 0;padding-top:11px;border-top:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 16%,var(--dsw-alias-border-l1));white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;font-size:15px;line-height:1.72;color:var(--dsw-alias-label-primary)}',
        '.ic-edit{display:flex;flex-direction:column;gap:9px;margin-top:10px}',
        '.ic-edit textarea{display:block;width:100%;min-height:96px;box-sizing:border-box;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:15px;line-height:1.65;resize:vertical}',
        '.ic-edit-footer{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:12px}',
        '.ic-edit-attachments{display:flex;align-items:center;flex-wrap:wrap;gap:8px}',
        '.ic-edit-attachments .ic-btn{min-height:32px}',
        '.ic-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:240px;padding:30px 20px;border:1px dashed var(--dsw-alias-border-l1);border-radius:16px;text-align:center}',
        '.ic-empty-mark{display:grid;place-items:center;width:48px;height:48px;margin-bottom:2px;border-radius:14px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-layer-1)}',
        '.ic-empty-title{margin:0;font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary)}',
        '.ic-empty-body{margin:0;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}',
        '.ic-file{display:none}',
        '.ic-pending-images{display:flex;flex-wrap:wrap;gap:8px;padding:0 2px 10px}',
        '.ic-pending-image{position:relative;width:88px;height:88px;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-2)}',
        '.ic-pending-image img{display:block;width:100%;height:100%;object-fit:cover}',
        '.ic-pending-remove,.ic-media-remove{position:absolute;top:4px;right:4px;display:grid;place-items:center;width:23px;height:23px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:16px;line-height:1;cursor:pointer}',
        '.ic-pending-remove:disabled{opacity:.45;cursor:default}',
        '.ic-media-remove{z-index:2;opacity:.9;transition:opacity .14s ease,border-color .14s ease}',
        '.ic-media-remove:hover,.ic-media-remove:focus-visible{opacity:1;border-color:var(--dsw-alias-brand-primary)}',
        '.ic-composer-hint-note{display:block;padding:0 2px 7px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
        '.ic-pending-media-list{display:flex;flex-wrap:wrap;gap:8px;padding:0 2px 10px}',
        '.ic-pending-video-card,.ic-pending-audio-card{position:relative;display:flex;align-items:center;gap:8px;box-sizing:border-box;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:11px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}',
        '.ic-pending-video-card{width:150px;flex-direction:column;align-items:stretch;gap:0;overflow:hidden;padding:0}',
        '.ic-pending-video-frame{position:relative;width:100%;height:92px;overflow:hidden;background:var(--dsw-alias-bg-base)}',
        '.ic-pending-video-frame video{display:block;width:100%;height:100%;object-fit:cover;background:var(--dsw-alias-bg-base);pointer-events:none}',
        '.ic-pending-audio-card{max-width:260px;min-height:54px;padding:8px 34px 8px 10px}',
        '.ic-pending-clip-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:1.4}',
        '.ic-pending-video-name{display:block;padding:5px 8px;font-size:11px;line-height:1.35;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.ic-note-images{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px;padding-top:11px;border-top:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 16%,var(--dsw-alias-border-l1))}',
        '.ic-note-videos,.ic-note-audios{display:flex;flex-direction:column;gap:8px;margin-top:11px;padding-top:11px;border-top:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 16%,var(--dsw-alias-border-l1))}',
        '.ic-note-video{display:flex;flex-direction:column;gap:5px;padding:8px;border:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 22%,var(--dsw-alias-border-l1));border-radius:11px;background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 4%,var(--dsw-alias-bg-layer-2))}',
        '.ic-note-video video{display:block;width:100%;max-height:260px;border-radius:8px;background:var(--dsw-alias-bg-base)}',
        '.ic-note-audio{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border:1px solid color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 22%,var(--dsw-alias-border-l1));border-radius:11px;background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 4%,var(--dsw-alias-bg-layer-2))}',
        '.ic-note-audio audio{display:block;width:100%;height:36px}',
        '.ic-note-audio-head{display:flex;align-items:center;gap:6px;min-width:0;color:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 48%,var(--dsw-alias-label-primary))}',
        '.ic-note-media-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary)}',
        '.ic-note-media-missing,.ic-note-media-loading{display:grid;place-items:center;min-height:64px;padding:8px;border:1px dashed var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.5;text-align:center}',
        '.ic-saved-media{position:relative;display:block;min-width:0}',
        '.ic-saved-media-image{width:112px;height:112px}',
        '.ic-saved-media-audio .ic-note-audio{padding-right:38px}',
        '.ic-media-confirm{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:10px;margin-top:10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:color-mix(in srgb,var(--ic-accent,var(--dsw-alias-brand-primary)) 6%,var(--dsw-alias-bg-layer-2));font-size:12px;line-height:1.5}',
        '.ic-media-confirm-text{flex:1 1 140px;min-width:0;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary)}',
        '.ic-media-confirm .ic-link{font-size:12px}',
        '.ic-media-confirm .ic-link.ic-danger{color:var(--dsw-alias-state-error-primary)}',
        '.ic-note-image{display:block;box-sizing:border-box;width:112px;height:112px;padding:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);font:inherit;cursor:pointer;transition:border-color .14s ease}',
        '.ic-note-image:hover{border-color:var(--dsw-alias-brand-primary)}',
        '.ic-note-image img{display:block;width:100%;height:100%;object-fit:cover}',
        '.ic-note-image:focus-visible,.ic-pending-remove:focus-visible,.ic-media-remove:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
        '.ic-note-image-missing,.ic-note-image-loading{display:grid;place-items:center;padding:8px;text-align:center;font-size:12px;line-height:1.5;cursor:default}',
        '.ic-note-image-loading{background:linear-gradient(110deg,var(--dsw-alias-bg-layer-2) 35%,var(--dsw-alias-bg-layer-1) 50%,var(--dsw-alias-bg-layer-2) 65%);background-size:220% 100%;animation:ic-image-shimmer 1.4s linear infinite}',
        '@keyframes ic-image-shimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}',
        '.ic-image-lightbox{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:color-mix(in srgb,var(--dsw-alias-bg-base) 84%,transparent);backdrop-filter:blur(5px)}',
        '.ic-image-lightbox-panel{display:flex;flex-direction:column;gap:10px;max-width:min(92vw,1200px);max-height:92vh}',
        '.ic-image-lightbox-img{display:block;max-width:min(92vw,1200px);max-height:80vh;object-fit:contain;border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 18px 60px color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent)}',
        '.ic-image-lightbox-empty{display:grid;place-items:center;width:min(70vw,480px);height:240px;border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:13px}',
        '.ic-image-lightbox-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;min-width:0;padding:0 2px;color:var(--dsw-alias-label-secondary);font-size:12px}',
        '.ic-image-lightbox-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '@media (max-width:680px){.ic-list[data-layout="horizontal"]{grid-template-columns:minmax(0,1fr)}}',
        '@media (max-width:640px){.ic-shell{padding:24px 16px 56px}.ic-header{flex-direction:column;gap:14px}.ic-header-actions{justify-content:flex-start}.ic-title{font-size:22px}.ic-btn{min-height:38px}.ic-composer{padding:12px 13px 11px}.ic-search{flex-basis:100%}.ic-date-box{margin-left:auto}.ic-note{padding:14px 14px 13px}.ic-note-top{flex-direction:column}.ic-note-side{flex-direction:row;align-items:center;justify-content:space-between;width:100%;flex-wrap:wrap}.ic-theme{font-size:19px}.ic-switch{min-height:36px}}',
        '@media (max-width:640px){.ic-note-image,.ic-saved-media-image{width:96px;height:96px}.ic-image-lightbox{padding:12px}.ic-pending-image{width:78px;height:78px}}',
        '@media (prefers-reduced-motion:reduce){.ic-dot[data-pulse="true"],.ic-progress>span[data-indeterminate="true"],.ic-note-image-loading,.ic-list[data-layout] .ic-note{animation:none}.ic-progress>span[data-indeterminate="true"]{width:100%;opacity:.45}.ic-keyword::after{display:none}.ic-keyword,.ic-keyword:hover,.ic-keyword:active{transform:none}.ic-btn,.ic-note-image,.ic-keyword,.ic-layout-btn,.ic-note,.ic-composer,.ic-note-video,.ic-note-audio,.ic-pending-video-card,.ic-pending-audio-card,.ic-media-remove{transition:none}}',
      ].join('\n');

      function Icon(props) {
        const size = props.size || 20;
        return h('svg', {
          viewBox: '0 0 36 36', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false',
        }, h('path', { d: AROUND_THE_SPARK, stroke: 'currentColor', strokeWidth: 2.4, strokeLinejoin: 'round' }),
        h('path', { d: SPARK, fill: 'currentColor' }));
      }

      function MicrophoneIcon(props) {
        const size = props.size || 16;
        return h('svg', { viewBox: '0 0 20 20', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false' },
          h('rect', { x: 7, y: 2.5, width: 6, height: 9, rx: 3, stroke: 'currentColor', strokeWidth: 1.6 }),
          h('path', { d: 'M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v3M7 18h6', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
      }

      function StopIcon() {
        return h('svg', { viewBox: '0 0 20 20', width: 14, height: 14, fill: 'currentColor', 'aria-hidden': true, focusable: 'false' },
          h('rect', { x: 4.5, y: 4.5, width: 11, height: 11, rx: 2 }));
      }

      function ImageIcon(props) {
        const size = props.size || 16;
        return h('svg', { viewBox: '0 0 20 20', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false' },
          h('rect', { x: 2.5, y: 3.5, width: 15, height: 13, rx: 2.5, stroke: 'currentColor', strokeWidth: 1.5 }),
          h('circle', { cx: 7, cy: 8, r: 1.3, fill: 'currentColor' }),
          h('path', { d: 'm4.5 14.2 4-4 2.7 2.7 1.9-1.9 2.6 2.6', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
      }

      function VideoIcon(props) {
        const size = props.size || 16;
        return h('svg', { viewBox: '0 0 20 20', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false' },
          h('rect', { x: 2.5, y: 4, width: 15, height: 12, rx: 2.5, stroke: 'currentColor', strokeWidth: 1.5 }),
          h('path', { d: 'M8.2 7.4v5.2l4.4-2.6Z', fill: 'currentColor' }));
      }

      function MusicIcon(props) {
        const size = props.size || 16;
        return h('svg', { viewBox: '0 0 20 20', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false' },
          h('path', { d: 'M8 14.5V5.8l7-1.4v8.4M8 8l7-1.4', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          h('ellipse', { cx: 5.8, cy: 14.7, rx: 2.3, ry: 1.8, fill: 'currentColor' }),
          h('ellipse', { cx: 12.8, cy: 13.1, rx: 2.3, ry: 1.8, fill: 'currentColor' }));
      }

      function useStoredMediaUrl(imageId) {
        const [loaded, setLoaded] = useState({ url: null, missing: false });
        useEffect(function () {
          let cancelled = false;
          let objectUrl = null;
          setLoaded({ url: null, missing: false });
          imageStoreGet(imageId).then(function (record) {
            if (cancelled) return;
            if (!record || !record.blob) {
              setLoaded({ url: null, missing: true });
              return;
            }
            const storedBlob = record.type && record.blob.type !== record.type
              ? record.blob.slice(0, record.blob.size, record.type)
              : record.blob;
            objectUrl = URL.createObjectURL(storedBlob);
            setLoaded({ url: objectUrl, missing: false });
          }, function () {
            if (!cancelled) setLoaded({ url: null, missing: true });
          });
          return function () {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
          };
        }, [imageId]);
        return loaded;
      }

      function StoredImage(props) {
        const image = props.image;
        const t = props.t;
        const loaded = useStoredMediaUrl(image.id);
        if (loaded.missing) {
          return h('div', { className: 'ic-note-image ic-note-image-missing', role: 'img', 'aria-label': t('imageUnavailable') },
            h('span', null, t('imageUnavailableShort')));
        }
        if (!loaded.url) return h('div', { className: 'ic-note-image ic-note-image-loading', 'aria-hidden': true });
        return h('button', {
          type: 'button', className: 'ic-note-image', title: t('imageOpen', { name: image.name }),
          'aria-label': t('imageOpen', { name: image.name }),
          onClick: function () { props.onPreview(image); },
        }, h('img', { src: loaded.url, alt: image.name || t('imageAlt'), loading: 'lazy' }));
      }

      function StoredVideo(props) {
        const video = props.video;
        const t = props.t;
        const loaded = useStoredMediaUrl(video.id);
        if (loaded.missing) {
          return h('div', { className: 'ic-note-video' },
            h('div', { className: 'ic-note-media-missing', role: 'status' }, t('videoUnavailable')));
        }
        if (!loaded.url) {
          return h('div', { className: 'ic-note-video' },
            h('div', { className: 'ic-note-media-loading', role: 'status' }, t('videoLoading')));
        }
        return h('div', { className: 'ic-note-video' },
          h('video', {
            controls: true, preload: 'metadata', playsInline: true, src: loaded.url,
            'aria-label': t('videoPlay', { name: video.name }),
          }),
          h('span', { className: 'ic-note-media-name', title: video.name }, video.name));
      }

      function StoredAudio(props) {
        const audio = props.audio;
        const t = props.t;
        const loaded = useStoredMediaUrl(audio.id);
        if (loaded.missing) {
          return h('div', { className: 'ic-note-audio' },
            h('div', { className: 'ic-note-media-missing', role: 'status' }, t('audioUnavailable')));
        }
        if (!loaded.url) {
          return h('div', { className: 'ic-note-audio' },
            h('div', { className: 'ic-note-media-loading', role: 'status' }, t('audioLoading')));
        }
        return h('div', { className: 'ic-note-audio' },
          h('div', { className: 'ic-note-audio-head' },
            h(MusicIcon, { size: 14 }),
            h('span', { className: 'ic-note-media-name', title: audio.name }, audio.name)),
          h('audio', {
            controls: true, preload: 'metadata', src: loaded.url,
            'aria-label': t('audioPlay', { name: audio.name }),
          }));
      }

      function ImageLightbox(props) {
        const t = props.t;
        const image = props.image;
        const loaded = useStoredMediaUrl(image.id);
        const closeRef = useRef(null);
        useEffect(function () {
          if (closeRef.current) closeRef.current.focus();
          function handleKey(event) {
            if (event.key === 'Escape') {
              event.preventDefault();
              props.onClose();
            }
          }
          window.addEventListener('keydown', handleKey);
          return function () { window.removeEventListener('keydown', handleKey); };
        }, [props.onClose]);
        return h('div', {
          className: 'ic-image-lightbox', role: 'dialog', 'aria-modal': 'true',
          'aria-label': t('imageViewerLabel', { name: image.name }),
          onClick: function (event) { if (event.target === event.currentTarget) props.onClose(); },
        },
          h('div', { className: 'ic-image-lightbox-panel' },
            loaded.url
              ? h('img', { className: 'ic-image-lightbox-img', src: loaded.url, alt: image.name || t('imageAlt') })
              : h('div', { className: 'ic-image-lightbox-empty', role: 'status' }, loaded.missing ? t('imageUnavailable') : t('imageLoading')),
            h('div', { className: 'ic-image-lightbox-bar' },
              h('span', { className: 'ic-image-lightbox-name' }, image.name),
              h('button', { ref: closeRef, type: 'button', className: 'ic-btn ic-btn-small', onClick: props.onClose }, t('close')))));
      }

      function SearchIcon() {
        return h('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true, focusable: 'false' },
          h('circle', { cx: 8.6, cy: 8.6, r: 5.1, stroke: 'currentColor', strokeWidth: 1.6 }),
          h('path', { d: 'm12.5 12.5 4 4', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }));
      }

      const EXTRACTION_CONTRIBUTION = Object.freeze({
        package: 'dsh-inspiration-collector',
        descriptors: Object.freeze([Object.freeze({
          id: 'dsh-inspiration-collector#inspirationCollector/extract',
          service: 'inspirationCollector',
          namespace: 'inspirationCollector',
          method: 'extract',
          description: 'Extract one highlighted theme and supporting keywords from a note.',
          invocation: { kind: 'direct' },
          parameters: [{
            name: 'text',
            wire: 'text',
            source: 'json',
            codec: {
              mode: 'strict',
              typeSymbol: 'string',
              create: function () {
                return { parse: function (value) { if (typeof value !== 'string') throw new TypeError('Expected string'); return value; } };
              },
            },
          }],
          cancellation: { parameter: 'signal' },
          result: {
            mode: 'strict',
            typeSymbol: 'InspirationKeywords',
            create: function () { return { parse: function (value) { return value; } }; },
          },
        })]),
      });

      function createExtractionRunner(store, callExtract) {
        const jobs = new Map();
        const listeners = new Set();
        let snapshot = {};
        let disposed = false;

        function emit() {
          const next = {};
          for (const entry of jobs.entries()) next[entry[0]] = entry[1].kind;
          snapshot = next;
          for (const listener of Array.from(listeners)) listener();
        }

        function cancelJob(id, job) {
          if (jobs.get(id) !== job) return;
          job.cancelled = true;
          job.abort.abort();
          jobs.delete(id);
          emit();
        }

        function readableError(result) {
          let message = result && result.error ? (result.error.message || result.error.code || '') : '';
          if (typeof message !== 'string') message = String(message);
          message = message.replace(/^.*gateway[^:]*:\s*/i, '').replace(/\s+/g, ' ').trim();
          if (message.length > 160) message = message.slice(0, 159) + '…';
          return message || 'DeepSeek 暂时没有返回关键词。';
        }

        async function runJob(noteId, sourceText, kind) {
          if (disposed) return;
          const abort = new AbortController();
          const job = { kind: kind, text: sourceText, abort: abort, cancelled: false };
          jobs.set(noteId, job);
          emit();
          let result;
          try {
            result = await callExtract(sourceText, abort.signal);
          } catch (error) {
            result = { ok: false, error: { message: error && error.message ? error.message : String(error) } };
          }
          if (disposed || job.cancelled || jobs.get(noteId) !== job) return;
          try {
            if (result && result.ok) {
              const applied = kind === 'auto'
                ? store.applyAutoKeywords(noteId, sourceText, result.value)
                : store.applyRegeneratedKeywords(noteId, sourceText, result.value);
              if (!applied.ok && applied.error !== 'discarded') {
                const message = applied.error === 'empty-theme' ? 'DeepSeek 没有提炼出主题词，请重试。' : '关键词没有保存成功，请重试。';
                if (kind === 'auto') store.failAutoKeywords(noteId, sourceText, message);
                else store.failRegeneratedKeywords(noteId, sourceText, message);
              }
            } else {
              const message = readableError(result);
              if (kind === 'auto') store.failAutoKeywords(noteId, sourceText, message);
              else store.failRegeneratedKeywords(noteId, sourceText, message);
            }
          } finally {
            if (jobs.get(noteId) === job) {
              jobs.delete(noteId);
              emit();
            }
            refresh();
          }
        }

        function refresh() {
          if (disposed) return;
          const state = store.getSnapshot().state;
          for (const entry of Array.from(jobs.entries())) {
            const id = entry[0];
            const job = entry[1];
            const note = state.notes.find(function (item) { return item.id === id; });
            if (!note || job.text !== note.text || (job.kind === 'auto' && (!state.autoExtract || note.keywordsManual))) {
              cancelJob(id, job);
            }
          }
          if (!state.autoExtract) return;
          let activeAuto = 0;
          for (const job of jobs.values()) if (job.kind === 'auto') activeAuto += 1;
          for (const note of state.notes) {
            if (activeAuto >= 2) break;
            if (note.keywordsState !== 'idle' || note.keywordsManual || note.keywordsStale || jobs.has(note.id)) continue;
            activeAuto += 1;
            void runJob(note.id, note.text, 'auto');
          }
        }

        function requestReextract(id) {
          if (disposed) return false;
          const note = store.getSnapshot().state.notes.find(function (item) { return item.id === id; });
          if (!note) return false;
          const existing = jobs.get(id);
          if (existing) cancelJob(id, existing);
          void runJob(id, note.text, 'manual');
          return true;
        }

        const unsubscribe = store.subscribe(refresh);
        return {
          getSnapshot: function () { return snapshot; },
          subscribe: function (listener) {
            listeners.add(listener);
            return function () { listeners.delete(listener); };
          },
          refresh: refresh,
          requestReextract: requestReextract,
          dispose: function () {
            if (disposed) return;
            disposed = true;
            unsubscribe();
            for (const job of jobs.values()) {
              job.cancelled = true;
              job.abort.abort();
            }
            jobs.clear();
            emit();
            listeners.clear();
          },
        };
      }

      async function apply(ctx) {
        const storage = window.localStorage;
        const store = createStore(storage);
        const bridge = {
          controller: null,
          listeners: new Set(),
          get: function () { return this.controller; },
          set: function (controller) {
            if (this.controller === controller) return;
            this.controller = controller;
            for (const listener of Array.from(this.listeners)) listener();
          },
          subscribe: function (listener) {
            this.listeners.add(listener);
            return () => this.listeners.delete(listener);
          },
        };

        ctx.effect(() => ctx.locale.register(NS, { zh: zh, en: en }), 'inspiration-collector: dictionaries');

        ctx.inject(['remote.speech'], (scope) => {
          const speech = scope.remote.speech;
          scope.effect(() => {
            bridge.set(speech);
            return () => { if (bridge.controller === speech) bridge.set(null); };
          }, 'inspiration-collector: speech remote presence');
        });

        let extractionMounted = false;
        let extractionMountError = '';
        let extractionService = null;
        try {
          await ctx.remote.$mount(EXTRACTION_CONTRIBUTION);
          const ready = ctx.inject(['remote.inspirationCollector'], function (scope) {
            extractionService = scope.remote.inspirationCollector;
          });
          let readinessTimer;
          try {
            await Promise.race([
              ready,
              new Promise(function (_, reject) {
                readinessTimer = setTimeout(function () {
                  reject(new Error('等待本地关键词接口就绪超时，请重试或重新打开 DSH。'));
                }, 8000);
              }),
            ]);
          } finally {
            if (readinessTimer) clearTimeout(readinessTimer);
          }
          if (!extractionService) throw new Error('关键词接口已挂载，但没有找到可用的提炼方法。');
          extractionMounted = true;
        } catch (error) {
          extractionMountError = error && error.message ? String(error.message) : String(error);
          console.warn('inspiration-collector: keyword extraction service is unavailable', error);
        }
        try {
          window.localStorage.setItem('dsh.inspiration-collector.diagnostic.v1', JSON.stringify({
            at: new Date().toISOString(),
            mounted: extractionMounted,
            service: Boolean(extractionService),
            error: extractionMountError,
            hasRemote: Boolean(ctx.remote),
          }));
        } catch (_error) {}
        const runner = createExtractionRunner(store, async function (text, signal) {
          if (!extractionService) {
            return { ok: false, error: { code: 'inspiration-collector/unavailable', message: extractionMountError || '自动提炼服务还没有准备好，请重试或重新打开 DSH。' } };
          }
          return await extractionService.extract(text, signal);
        });
        ctx.effect(() => {
          runner.refresh();
          return () => runner.dispose();
        }, 'inspiration-collector: keyword extraction runner');

        function InspirationPage(props) {
          const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
          const jobs = useSyncExternalStore(runner.subscribe, runner.getSnapshot, runner.getSnapshot);
          const notes = snapshot.state.notes;
          const [draft, setDraft] = useState('');
          const [query, setQuery] = useState('');
          const [date, setDate] = useState('');
          const [layout, setLayout] = useState(function () { return readLayoutMode(storage); });
          const [banner, setBanner] = useState(null);
          const [editingId, setEditingId] = useState(null);
          const [editText, setEditText] = useState('');
          const [keywordEditId, setKeywordEditId] = useState(null);
          const [themeDraft, setThemeDraft] = useState('');
          const [keywordsDraft, setKeywordsDraft] = useState('');
          const [keywordEditError, setKeywordEditError] = useState('');
          const [deletingId, setDeletingId] = useState(null);
          const [phase, setPhase] = useState('idle');
          const [elapsed, setElapsed] = useState(0);
          const [voiceMsg, setVoiceMsg] = useState(null);
          const [speechInfo, setSpeechInfo] = useState({ available: false, catalog: null, loading: false });
          const [pendingImages, setPendingImages] = useState([]);
          const [pendingVideos, setPendingVideos] = useState([]);
          const [pendingAudios, setPendingAudios] = useState([]);
          const [pendingEditImages, setPendingEditImages] = useState([]);
          const [pendingEditVideos, setPendingEditVideos] = useState([]);
          const [pendingEditAudios, setPendingEditAudios] = useState([]);
          const [savingDraft, setSavingDraft] = useState(false);
          const [savingEdit, setSavingEdit] = useState(false);
          const [previewImage, setPreviewImage] = useState(null);
          const [removingMedia, setRemovingMedia] = useState(null);
          const [cleanupIds, setCleanupIds] = useState([]);
          const draftRef = useRef(null);
          const fileRef = useRef(null);
          const imageInputRef = useRef(null);
          const videoInputRef = useRef(null);
          const audioInputRef = useRef(null);
          const editImageInputRef = useRef(null);
          const editVideoInputRef = useRef(null);
          const editAudioInputRef = useRef(null);
          const editBoxRef = useRef(null);
          const themeInputRef = useRef(null);
          const confirmDeleteRef = useRef(null);
          const noteActionRefs = useRef(new Map());
          const keywordActionRefs = useRef(new Map());
          const mediaRemoveRefs = useRef(new Map());
          const confirmMediaRef = useRef(null);
          const activeRef = useRef(null);
          const runRef = useRef(0);
          const mountedRef = useRef(true);
          const finishRef = useRef(null);
          const failRef = useRef(null);
          const savingDraftRef = useRef(false);
          const savingEditRef = useRef(false);
          const pendingImagesRef = useRef(pendingImages);
          pendingImagesRef.current = pendingImages;
          const pendingVideosRef = useRef(pendingVideos);
          pendingVideosRef.current = pendingVideos;
          const pendingAudiosRef = useRef(pendingAudios);
          pendingAudiosRef.current = pendingAudios;
          const pendingEditImagesRef = useRef(pendingEditImages);
          pendingEditImagesRef.current = pendingEditImages;
          const pendingEditVideosRef = useRef(pendingEditVideos);
          pendingEditVideosRef.current = pendingEditVideos;
          const pendingEditAudiosRef = useRef(pendingEditAudios);
          pendingEditAudiosRef.current = pendingEditAudios;
          const t = typeof props.t === 'function'
            ? props.t
            : (key, vars) => formatMessage((zh[key] || en[key] || key), vars);

          const flash = useCallback(function (text, tone) {
            setBanner({ text: text, tone: tone || 'info', seq: Math.random() });
          }, []);

          const deleteStoredAttachments = useCallback(async function (ids) {
            const outcome = await deleteAttachmentBlobs(ids);
            if (!outcome.ok && outcome.failed.length > 0 && mountedRef.current) {
              setCleanupIds(function (previous) { return mergeCleanupIds(previous, outcome.failed); });
            }
            return outcome.ok;
          }, []);

          const clearAttachmentCleanupIds = useCallback(function (ids) {
            if (!Array.isArray(ids) || ids.length === 0) return;
            setCleanupIds(function (previous) {
              const next = previous.filter(function (id) { return ids.indexOf(id) === -1; });
              return next.length === previous.length ? previous : next;
            });
          }, []);

          useEffect(function () {
            return function () {
              for (const list of [pendingImagesRef.current, pendingVideosRef.current, pendingAudiosRef.current, pendingEditImagesRef.current, pendingEditVideosRef.current, pendingEditAudiosRef.current]) {
                for (const item of list) {
                  try { URL.revokeObjectURL(item.url); } catch (_error) {}
                }
              }
            };
          }, []);

          const closePreview = useCallback(function () { setPreviewImage(null); }, []);

          useEffect(function () {
            if (banner === null) return undefined;
            if (banner.tone === 'error') return undefined;
            const timer = window.setTimeout(function () { setBanner(null); }, 4200);
            return function () { window.clearTimeout(timer); };
          }, [banner]);

          useEffect(function () {
            const migratedCount = store.consumeMigrationCount();
            if (migratedCount > 0) flash(t('migrated', { count: migratedCount }), 'success');
          }, [flash, t]);

          useEffect(function () {
            if (editingId !== null && editBoxRef.current) {
              const box = editBoxRef.current;
              box.focus();
              try { box.setSelectionRange(box.value.length, box.value.length); } catch (_error) {}
            }
          }, [editingId]);

          useEffect(function () {
            if (deletingId !== null && confirmDeleteRef.current) confirmDeleteRef.current.focus();
          }, [deletingId]);

          useEffect(function () {
            if (keywordEditId !== null && themeInputRef.current) themeInputRef.current.focus();
          }, [keywordEditId]);

          useEffect(function () {
            if (removingMedia === null) return undefined;
            if (confirmMediaRef.current) confirmMediaRef.current.focus();
            function handleMediaEscape(event) {
              if (event.key !== 'Escape') return;
              event.preventDefault();
              cancelMediaRemove();
            }
            window.addEventListener('keydown', handleMediaEscape);
            return function () { window.removeEventListener('keydown', handleMediaEscape); };
          }, [removingMedia]);

          const localProvider = useMemo(function () {
            return pickLocalProvider(speechInfo.catalog);
          }, [speechInfo.catalog]);

          const loadCatalog = useCallback(async function () {
            const speech = bridge.get();
            if (!speech) {
              if (mountedRef.current) setSpeechInfo({ available: false, catalog: null, loading: false });
              return null;
            }
            if (mountedRef.current) setSpeechInfo(function (previous) {
              return { available: true, catalog: previous.catalog, loading: previous.catalog === null };
            });
            try {
              const result = await speech.catalog();
              if (!mountedRef.current) return null;
              if (!result.ok) throw result.error || new Error('catalog failed');
              setSpeechInfo({ available: true, catalog: result.value, loading: false });
              return result.value;
            } catch (error) {
              if (mountedRef.current) setSpeechInfo({ available: true, catalog: null, loading: false });
              return null;
            }
          }, []);

          useEffect(function () {
            mountedRef.current = true;
            void loadCatalog();
            const unsubscribe = bridge.subscribe(function () { void loadCatalog(); });
            return function () {
              mountedRef.current = false;
              unsubscribe();
            };
          }, [loadCatalog]);

          const flashStorageError = useCallback(function (result) {
            if (result && result.ok) return false;
            const key = result && result.error === 'read' ? 'storageReadError' : 'storageWriteError';
            setBanner({ text: t(key), tone: 'error', seq: Math.random() });
            return true;
          }, [t]);

          function pendingListFor(scope, kind) {
            if (scope === 'edit') return kind === 'video' ? pendingEditVideos : kind === 'audio' ? pendingEditAudios : pendingEditImages;
            return kind === 'video' ? pendingVideos : kind === 'audio' ? pendingAudios : pendingImages;
          }

          function setPendingListFor(scope, kind, updater) {
            if (scope === 'edit') {
              if (kind === 'video') setPendingEditVideos(updater);
              else if (kind === 'audio') setPendingEditAudios(updater);
              else setPendingEditImages(updater);
              return;
            }
            if (kind === 'video') setPendingVideos(updater);
            else if (kind === 'audio') setPendingAudios(updater);
            else setPendingImages(updater);
          }

          function isScopeSaving(scope) {
            return scope === 'edit' ? savingEditRef.current : savingDraftRef.current;
          }

          function savedAttachmentCount(scope, kind) {
            if (scope !== 'edit' || editingId === null) return 0;
            const note = notes.find(function (item) { return item.id === editingId; });
            if (!note) return 0;
            const list = kind === 'video' ? note.videos : kind === 'audio' ? note.audios : note.images;
            return Array.isArray(list) ? list.length : 0;
          }

          function addAttachmentFiles(scope, kind, files) {
            if (isScopeSaving(scope) || !Array.isArray(files) || files.length === 0) return { chosen: [], ignored: 0 };
            const ignoredKey = kind === 'video' ? 'videoSomeIgnored' : kind === 'audio' ? 'audioSomeIgnored' : 'imageSomeIgnored';
            const fallbackName = kind === 'video' ? 'video' : kind === 'audio' ? 'audio' : 'image';
            const current = pendingListFor(scope, kind);
            const existing = savedAttachmentCount(scope, kind);
            const planned = planAttachmentAdd(kind, files, existing, current.length);
            const chosen = planned.chosen;
            const ignored = planned.ignored;
            if (chosen.length === 0) {
              if (ignored > 0) flash(t(ignoredKey, { count: ignored }), 'warning');
              return { chosen: [], ignored: ignored };
            }
            const now = Date.now();
            const items = chosen.map(function (file) {
              const type = normalizeMediaType(kind, file.type, file.name);
              const blob = file.slice(0, file.size, type);
              return {
                id: newMediaId(kind, now), name: (file.name || fallbackName).slice(0, 120), type: type,
                size: file.size, blob: blob, url: URL.createObjectURL(blob),
              };
            });
            setPendingListFor(scope, kind, function (previous) { return previous.concat(items); });
            if (ignored > 0) flash(t(ignoredKey, { count: ignored }), 'warning');
            return { chosen: items, ignored: ignored };
          }

          function addImageFiles(files) { return addAttachmentFiles('main', 'image', files); }
          function addVideoFiles(files) { return addAttachmentFiles('main', 'video', files); }
          function addAudioFiles(files) { return addAttachmentFiles('main', 'audio', files); }

          function handleImagePick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addImageFiles(files);
          }

          function handleVideoPick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addVideoFiles(files);
          }

          function handleAudioPick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addAudioFiles(files);
          }

          function handleEditImagePick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addAttachmentFiles('edit', 'image', files);
          }

          function handleEditVideoPick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addAttachmentFiles('edit', 'video', files);
          }

          function handleEditAudioPick(event) {
            const input = event.target;
            const files = Array.from(input.files || []);
            input.value = '';
            addAttachmentFiles('edit', 'audio', files);
          }

          function handlePasteImages(scope, event) {
            if (!event || !event.clipboardData || isScopeSaving(scope)) return false;
            const entries = collectClipboardImages(event.clipboardData, pasteImageStamp(new Date()), t('pastedImagePrefix'));
            if (entries.length === 0) return false;
            const files = entries.map(clipboardEntryFile);
            const result = addAttachmentFiles(scope, 'image', files);
            if (result.chosen.length > 0) event.preventDefault();
            return result.chosen.length > 0;
          }

          function removePendingAttachment(scope, kind, id) {
            if (isScopeSaving(scope)) return;
            const target = pendingListFor(scope, kind).find(function (item) { return item.id === id; });
            if (!target) return;
            try { URL.revokeObjectURL(target.url); } catch (_error) {}
            setPendingListFor(scope, kind, function (previous) { return previous.filter(function (item) { return item.id !== id; }); });
          }

          function removePendingImage(id) { removePendingAttachment('main', 'image', id); }
          function removePendingVideo(id) { removePendingAttachment('main', 'video', id); }
          function removePendingAudio(id) { removePendingAttachment('main', 'audio', id); }

          function openImagePicker() {
            if (!savingDraftRef.current && imageInputRef.current) imageInputRef.current.click();
          }

          function openVideoPicker() {
            if (!savingDraftRef.current && videoInputRef.current) videoInputRef.current.click();
          }

          function openAudioPicker() {
            if (!savingDraftRef.current && audioInputRef.current) audioInputRef.current.click();
          }

          function openEditImagePicker() {
            if (!savingEditRef.current && editImageInputRef.current) editImageInputRef.current.click();
          }

          function openEditVideoPicker() {
            if (!savingEditRef.current && editVideoInputRef.current) editVideoInputRef.current.click();
          }

          function openEditAudioPicker() {
            if (!savingEditRef.current && editAudioInputRef.current) editAudioInputRef.current.click();
          }

          function releasePendingUrls(items) {
            for (const item of items) {
              try { URL.revokeObjectURL(item.url); } catch (_error) {}
            }
          }

          function releasePendingImages(images) {
            releasePendingUrls(images);
          }

          function discardEditPending() {
            releasePendingUrls(pendingEditImagesRef.current);
            releasePendingUrls(pendingEditVideosRef.current);
            releasePendingUrls(pendingEditAudiosRef.current);
            setPendingEditImages([]);
            setPendingEditVideos([]);
            setPendingEditAudios([]);
          }

          const saveDraft = useCallback(async function () {
            if (phase === 'recording' || phase === 'transcribing' || phase === 'requesting' || phase === 'preparing') return;
            if (savingDraftRef.current) return;
            if (normalizeText(draft) === '') return;
            const images = pendingImages.slice();
            const videos = pendingVideos.slice();
            const audios = pendingAudios.slice();
            const metadata = images.map(function (image) {
              return { id: image.id, name: image.name, type: image.type, size: image.size };
            });
            const videoMetadata = videos.map(function (video) {
              return { id: video.id, name: video.name, type: video.type, size: video.size };
            });
            const audioMetadata = audios.map(function (audio) {
              return { id: audio.id, name: audio.name, type: audio.type, size: audio.size };
            });
            const attachments = images.concat(videos, audios);
            savingDraftRef.current = true;
            setSavingDraft(true);
            const storedIds = [];
            try {
              try {
                for (const item of attachments) {
                  await imageStorePut(item.id, {
                    id: item.id, name: item.name, type: item.type, size: item.size,
                    blob: item.blob, createdAt: Date.now(),
                  });
                  storedIds.push(item.id);
                }
              } catch (_error) {
                const cleaned = await deleteStoredAttachments(storedIds);
                if (mountedRef.current) flash(t(cleaned ? 'attachmentSaveFailed' : 'attachmentRollbackCleanupFailed'), 'error');
                return;
              }
              const result = store.add(draft, undefined, metadata, videoMetadata, audioMetadata);
              if (flashStorageError(result)) {
                if (storedIds.length > 0) {
                  const cleaned = await deleteStoredAttachments(storedIds);
                  if (!cleaned && mountedRef.current) flash(t('attachmentRollbackCleanupFailed'), 'error');
                }
                return;
              }
              clearAttachmentCleanupIds(attachments.map(function (item) { return item.id; }));
              releasePendingUrls(attachments);
              setPendingImages([]);
              setPendingVideos([]);
              setPendingAudios([]);
              setDraft('');
              setVoiceMsg(null);
              flash(t('saved'), 'success');
              if (draftRef.current) draftRef.current.focus();
            } finally {
              savingDraftRef.current = false;
              setSavingDraft(false);
            }
          }, [clearAttachmentCleanupIds, deleteStoredAttachments, draft, flash, flashStorageError, pendingAudios, pendingImages, pendingVideos, phase, store, t]);

          const finishRecording = useCallback(async function (hitLimit) {
            const active = activeRef.current;
            if (!active || active.phase !== 'recording') return;
            active.phase = 'transcribing';
            if (active.timer) window.clearTimeout(active.timer);
            if (active.ticker) window.clearInterval(active.ticker);
            setPhase('transcribing');
            setElapsed(0);
            try {
              const audio = await active.capture.stop(active.maxDurationSeconds);
              if (activeRef.current !== active || !mountedRef.current) return;
              const speech = bridge.get();
              if (!speech) {
                setPhase('idle');
                setVoiceMsg({ kind: 'info', text: t('voiceMissing') });
                return;
              }
              if (audio.byteLength > active.maxAudioBytes) {
                setPhase('idle');
                setVoiceMsg({ kind: 'error', text: t('voiceTooLarge') });
                return;
              }
              const result = await speech.transcribe({
                audioBase64: audioBase64(audio),
                providerId: active.providerId,
                language: 'auto',
              }, active.abort.signal);
              if (activeRef.current !== active || !mountedRef.current) return;
              if (!result.ok) {
                setPhase('idle');
                setVoiceMsg({ kind: 'error', text: speechFailureMessage(result.error, t) });
                return;
              }
              const text = normalizeText(result.value && result.value.text);
              if (text === '') {
                setPhase('idle');
                setVoiceMsg({ kind: 'error', text: t('voiceEmpty') });
                return;
              }
              setDraft(function (previous) {
                return previous.trim() === '' ? text : previous.replace(/\s+$/, '') + ' ' + text;
              });
              setPhase('idle');
              setVoiceMsg(null);
              flash(t(hitLimit ? 'voiceLimit' : 'voiceInserted'), hitLimit ? 'warning' : 'success');
              window.setTimeout(function () { if (draftRef.current) draftRef.current.focus(); }, 0);
            } catch (failure) {
              if (active.abort.signal.aborted || !mountedRef.current) return;
              setPhase('idle');
              setVoiceMsg({ kind: 'error', text: (failure && failure.kind ? recordingErrorMessage(failure, t) : speechFailureMessage(failure, t)) });
            } finally {
              if (active.timer) window.clearTimeout(active.timer);
              if (active.ticker) window.clearInterval(active.ticker);
              try { await active.capture.dispose(); } catch (_error) {}
              if (activeRef.current === active) {
                activeRef.current = null;
                if (mountedRef.current) { setElapsed(0); setPhase('idle'); }
              }
            }
          }, [flash, t]);

          finishRef.current = finishRecording;

          const failRecording = useCallback(function (failure) {
            const active = activeRef.current;
            if (!active) return;
            active.abort.abort();
            activeRef.current = null;
            if (active.timer) window.clearTimeout(active.timer);
            if (active.ticker) window.clearInterval(active.ticker);
            try { void active.capture.dispose(); } catch (_error) {}
            if (mountedRef.current) {
              setPhase('idle');
              setElapsed(0);
              const message = recordingErrorMessage(failure, t);
              if (message) setVoiceMsg({ kind: failure.kind === 'cancelled' ? 'info' : 'error', text: message });
            }
          }, [t]);

          failRef.current = failRecording;

          const cancelVoice = useCallback(function () {
            const active = activeRef.current;
            runRef.current += 1;
            if (active) {
              active.abort.abort();
              active.phase = 'cancelled';
              activeRef.current = null;
              if (active.timer) window.clearTimeout(active.timer);
              if (active.ticker) window.clearInterval(active.ticker);
              try { void active.capture.dispose(); } catch (_error) {}
            }
            setPhase('idle');
            setElapsed(0);
            setVoiceMsg(null);
            flash(t('voiceCancelled'), 'info');
          }, [flash, t]);

          const startRecording = useCallback(async function (catalog, provider) {
            if (activeRef.current) return;
            const capture = new Recording();
            const active = {
              capture: capture,
              abort: new AbortController(),
              run: ++runRef.current,
              phase: 'requesting',
              providerId: provider.id,
              maxDurationSeconds: Number(catalog.maxDurationSeconds) > 0 ? Number(catalog.maxDurationSeconds) : 120,
              maxAudioBytes: Number(catalog.maxAudioBytes) > 0 ? Number(catalog.maxAudioBytes) : 4 * 1024 * 1024,
              timer: null,
              ticker: null,
              startedAt: 0,
            };
            activeRef.current = active;
            setPhase('requesting');
            setElapsed(0);
            setVoiceMsg(null);
            try {
              await capture.start(function (failure) {
                if (activeRef.current === active && active.phase === 'recording') {
                  if (failure && failure.kind === 'cancelled') return;
                  if (failRef.current) failRef.current(failure);
                }
              });
              if (activeRef.current !== active) {
                try { await capture.dispose(); } catch (_error) {}
                return;
              }
              active.phase = 'recording';
              active.startedAt = Date.now();
              setPhase('recording');
              active.ticker = window.setInterval(function () {
                if (activeRef.current === active) setElapsed(Math.floor((Date.now() - active.startedAt) / 1000));
              }, 250);
              active.timer = window.setTimeout(function () {
                if (finishRef.current) void finishRef.current(true);
              }, active.maxDurationSeconds * 1000);
            } catch (failure) {
              if (activeRef.current === active) activeRef.current = null;
              try { await capture.dispose(); } catch (_error) {}
              if (!mountedRef.current || active.run !== runRef.current) return;
              setPhase('idle');
              setElapsed(0);
              const message = recordingErrorMessage(failure, t);
              if (message) setVoiceMsg({ kind: 'error', text: message });
            }
          }, [t]);

          const handleMicClick = useCallback(async function () {
            if (phase === 'recording') {
              void finishRecording(false);
              return;
            }
            if (phase === 'requesting' || phase === 'transcribing' || phase === 'preparing') return;
            setVoiceMsg(null);
            const speech = bridge.get();
            if (!speech) {
              setVoiceMsg({ kind: 'info', text: t('voiceMissing') });
              return;
            }
            let catalog = speechInfo.catalog;
            if (!catalog) catalog = await loadCatalog();
            if (!catalog) {
              setVoiceMsg({ kind: 'info', text: t('voiceMissing') });
              return;
            }
            const provider = pickLocalProvider(catalog);
            if (!provider) {
              setVoiceMsg({ kind: 'info', text: t('voiceNoLocal') });
              return;
            }
            const prepPhase = provider.preparation && provider.preparation.phase;
            if (canRecordPhase(prepPhase)) {
              void startRecording(catalog, provider);
              return;
            }
            if (prepPhase === 'unprepared' || prepPhase === 'cancelled') {
              setVoiceMsg({ kind: 'setup', providerId: provider.id });
              return;
            }
            if (prepPhase === 'failed') {
              setVoiceMsg({ kind: 'error', text: t('voicePrepareFailed', { message: provider.preparation && provider.preparation.message ? provider.preparation.message : '' }) });
              return;
            }
            if (isPreparingPhase(prepPhase)) {
              setPhase('preparing');
              void loadCatalog();
              return;
            }
            setVoiceMsg({ kind: 'info', text: t('voiceProviderPreparing') });
            void loadCatalog();
          }, [finishRecording, loadCatalog, phase, speechInfo.catalog, startRecording, t]);

          const prepareLocal = useCallback(async function () {
            const speech = bridge.get();
            const provider = pickLocalProvider(speechInfo.catalog);
            if (!speech || !provider) {
              setVoiceMsg({ kind: 'info', text: t('voiceMissing') });
              return;
            }
            try {
              const result = await speech.prepare(provider.id);
              if (!result.ok) {
                setVoiceMsg({ kind: 'error', text: t('voicePrepareFailed', { message: result.error && result.error.message ? result.error.message : '' }) });
                return;
              }
              setVoiceMsg(null);
              setPhase('preparing');
              void loadCatalog();
            } catch (error) {
              setVoiceMsg({ kind: 'error', text: t('voicePrepareFailed', { message: error && error.message ? error.message : String(error) }) });
            }
          }, [loadCatalog, speechInfo.catalog, t]);

          const cancelPreparation = useCallback(async function () {
            const speech = bridge.get();
            const provider = pickLocalProvider(speechInfo.catalog);
            if (speech && provider) {
              try { await speech.cancelPreparation(provider.id); } catch (_error) {}
            }
            setPhase('idle');
            setVoiceMsg({ kind: 'info', text: t('voicePrepareCancelled') });
            void loadCatalog();
          }, [loadCatalog, speechInfo.catalog, t]);

          const prepPhase = localProvider && localProvider.preparation ? localProvider.preparation.phase : null;
          useEffect(function () {
            if (phase !== 'preparing') return undefined;
            if (canRecordPhase(prepPhase)) {
              setPhase('idle');
              flash(t('voiceReady'), 'success');
              return undefined;
            }
            if (prepPhase === 'failed') {
              setPhase('idle');
              const prep = localProvider && localProvider.preparation;
              setVoiceMsg({ kind: 'error', text: t('voicePrepareFailed', { message: prep && prep.message ? prep.message : '' }) });
              return undefined;
            }
            if (prepPhase === 'cancelled') {
              setPhase('idle');
              setVoiceMsg({ kind: 'info', text: t('voicePrepareCancelled') });
              return undefined;
            }
            const timer = window.setInterval(function () { void loadCatalog(); }, 800);
            return function () { window.clearInterval(timer); };
          }, [flash, loadCatalog, localProvider, phase, prepPhase, t]);

          useEffect(function () {
            function cancelOnBlur() {
              if (activeRef.current && activeRef.current.phase === 'recording') cancelVoice();
            }
            function cancelOnHidden() {
              if (document.hidden && activeRef.current) cancelVoice();
            }
            function cancelOnEscape(event) {
              if (event.key === 'Escape' && (activeRef.current || phase === 'preparing')) {
                event.preventDefault();
                if (activeRef.current) cancelVoice(); else void cancelPreparation();
              }
            }
            window.addEventListener('blur', cancelOnBlur);
            document.addEventListener('visibilitychange', cancelOnHidden);
            document.addEventListener('keydown', cancelOnEscape);
            return function () {
              window.removeEventListener('blur', cancelOnBlur);
              document.removeEventListener('visibilitychange', cancelOnHidden);
              document.removeEventListener('keydown', cancelOnEscape);
            };
          }, [cancelPreparation, cancelVoice, phase]);

          useEffect(function () {
            return function () {
              runRef.current += 1;
              const active = activeRef.current;
              activeRef.current = null;
              if (active) {
                active.abort.abort();
                if (active.timer) window.clearTimeout(active.timer);
                if (active.ticker) window.clearInterval(active.ticker);
                try { void active.capture.dispose(); } catch (_error) {}
              }
            };
          }, []);

          const filtered = useMemo(function () { return filterNotes(notes, query, date); }, [notes, query, date]);
          const accentMap = useMemo(function () { return buildNoteAccentMap(notes); }, [notes]);
          const busy = phase === 'requesting' || phase === 'recording' || phase === 'transcribing' || phase === 'preparing';
          const hasFilters = query.trim() !== '' || date !== '';
          const autoExtract = snapshot.state.autoExtract !== false;
          const isMac = typeof navigator !== 'undefined' && /mac/i.test((navigator.platform || '') + ' ' + (navigator.userAgent || ''));
          const saveHint = t(isMac ? 'saveHintMac' : 'saveHintWin');

          function focusNoteAction(id) {
            const target = noteActionRefs.current.get(id);
            if (target && typeof target.focus === 'function') target.focus();
            else if (draftRef.current) draftRef.current.focus();
          }

          function focusKeywordAction(id) {
            const target = keywordActionRefs.current.get(id);
            if (target && typeof target.focus === 'function') target.focus();
            else focusNoteAction(id);
          }

          function startKeywordEdit(note) {
            if (savingEditRef.current) return;
            if (editingId !== null) discardEditPending();
            setEditingId(null);
            setEditText('');
            setDeletingId(null);
            setKeywordEditId(note.id);
            setThemeDraft(note.theme || '');
            setKeywordsDraft((note.keywords || []).join('、'));
            setKeywordEditError('');
          }

          function cancelKeywordEdit() {
            const id = keywordEditId;
            setKeywordEditId(null);
            setKeywordEditError('');
            if (id !== null) window.setTimeout(function () { focusKeywordAction(id); }, 0);
          }

          function saveKeywordEdit(id) {
            const parts = String(keywordsDraft || '').split(/[,，、;；\n]+/).map(function (part) { return part.trim(); }).filter(Boolean);
            const result = store.saveManualKeywords(id, themeDraft, parts);
            if (result.ok) {
              setKeywordEditId(null);
              setKeywordEditError('');
              flash(t('keywordsSaved'), 'success');
              window.setTimeout(function () { focusKeywordAction(id); }, 0);
            } else if (result.error === 'too-many-keywords') {
              setKeywordEditError(t('keywordsTooMany'));
            } else {
              flashStorageError(result);
            }
          }

          function reextractNote(id) {
            if (runner.requestReextract(id)) {
              setKeywordEditId(null);
              setKeywordEditError('');
              flash(t('keywordsReextracting'), 'info');
            } else {
              flash(t('keywordsFailedUnknown'), 'error');
            }
          }

          function keepKeywords(id) {
            const result = store.keepManualKeywords(id);
            if (!flashStorageError(result)) flash(t('keywordsSaved'), 'success');
          }

          function toggleAutoExtract() {
            const next = !autoExtract;
            const result = store.setAutoExtract(next);
            if (!flashStorageError(result)) flash(t(next ? 'autoExtractTurnedOn' : 'autoExtractTurnedOff'), 'info');
          }

          function searchKeyword(word) {
            if (isKeywordActive(query, word)) {
              setQuery('');
              return;
            }
            setQuery(word);
            setDate('');
          }

          function chooseLayout(mode) {
            const result = resolveLayoutChoice(storage, layout, mode);
            if (!result.ok) {
              flash(t('layoutSaveFailed'), 'error');
              return;
            }
            if (result.changed) setLayout(result.mode);
          }

          function startEdit(note) {
            if (savingEditRef.current) return;
            discardEditPending();
            setKeywordEditId(null);
            setKeywordEditError('');
            setDeletingId(null);
            setEditingId(note.id);
            setEditText(note.text);
          }

          function cancelEdit() {
            if (savingEditRef.current) return;
            const id = editingId;
            discardEditPending();
            setEditingId(null);
            setEditText('');
            if (id !== null) window.setTimeout(function () { focusNoteAction(id); }, 0);
          }

          async function saveEdit(id) {
            if (savingEditRef.current) return;
            if (normalizeText(editText) === '') return;
            const images = pendingEditImages.slice();
            const videos = pendingEditVideos.slice();
            const audios = pendingEditAudios.slice();
            const imageMetadata = images.map(function (image) {
              return { id: image.id, name: image.name, type: image.type, size: image.size };
            });
            const videoMetadata = videos.map(function (video) {
              return { id: video.id, name: video.name, type: video.type, size: video.size };
            });
            const audioMetadata = audios.map(function (audio) {
              return { id: audio.id, name: audio.name, type: audio.type, size: audio.size };
            });
            const attachments = images.concat(videos, audios);
            savingEditRef.current = true;
            setSavingEdit(true);
            const storedIds = [];
            try {
              try {
                for (const item of attachments) {
                  await imageStorePut(item.id, {
                    id: item.id, name: item.name, type: item.type, size: item.size,
                    blob: item.blob, createdAt: Date.now(),
                  });
                  storedIds.push(item.id);
                }
              } catch (_error) {
                const cleaned = await deleteStoredAttachments(storedIds);
                if (mountedRef.current) flash(t(cleaned ? 'attachmentSaveFailed' : 'attachmentRollbackCleanupFailed'), 'error');
                return;
              }
              let result;
              try {
                result = store.update(id, editText, undefined, {
                  images: imageMetadata,
                  videos: videoMetadata,
                  audios: audioMetadata,
                });
              } catch (_error) {
                result = { ok: false, error: 'write' };
              }
              if (!result || !result.ok) {
                const cleaned = await deleteStoredAttachments(storedIds);
                if (mountedRef.current) {
                  if (!cleaned) flash(t('attachmentRollbackCleanupFailed'), 'error');
                  else if (result && (result.error === 'read' || result.error === 'write')) flashStorageError(result);
                  else flash(t('attachmentSaveFailed'), 'error');
                }
                return;
              }
              let droppedCleanupFailed = false;
              let keptAttachmentIds = [];
              if (attachments.length > 0) {
                const savedNote = store.getSnapshot().state.notes.find(function (item) { return item.id === id; });
                const savedIds = savedNote ? collectAttachmentIds(savedNote) : [];
                const attachmentIds = attachments.map(function (item) { return item.id; });
                keptAttachmentIds = attachmentIds.filter(function (itemId) { return savedIds.indexOf(itemId) !== -1; });
                const droppedIds = attachmentIds.filter(function (itemId) { return savedIds.indexOf(itemId) === -1; });
                if (droppedIds.length > 0) {
                  droppedCleanupFailed = !(await deleteStoredAttachments(droppedIds));
                }
              }
              if (!mountedRef.current) return;
              if (result.unchanged && attachments.length > 0) {
                flash(t(droppedCleanupFailed ? 'attachmentRollbackCleanupFailed' : 'attachmentSaveFailed'), 'error');
                return;
              }
              if (keptAttachmentIds.length > 0) clearAttachmentCleanupIds(keptAttachmentIds);
              releasePendingUrls(attachments);
              setPendingEditImages([]);
              setPendingEditVideos([]);
              setPendingEditAudios([]);
              setEditingId(null);
              setEditText('');
              if (!result.unchanged) flash(t(droppedCleanupFailed ? 'attachmentDroppedCleanupFailed' : 'updated'), droppedCleanupFailed ? 'error' : 'success');
              window.setTimeout(function () { focusNoteAction(id); }, 0);
            } finally {
              savingEditRef.current = false;
              if (mountedRef.current) setSavingEdit(false);
            }
          }

          function requestDelete(id) {
            if (savingEditRef.current) return;
            if (editingId !== null) {
              discardEditPending();
              setEditingId(null);
              setEditText('');
            }
            if (keywordEditId !== null) {
              setKeywordEditId(null);
              setKeywordEditError('');
            }
            setDeletingId(id);
          }

          function cancelDelete(id) {
            setDeletingId(null);
            window.setTimeout(function () { focusNoteAction(id); }, 0);
          }

          function registerMediaRemoveRef(key, element) {
            if (element) mediaRemoveRefs.current.set(key, element);
            else mediaRemoveRefs.current.delete(key);
          }

          function requestMediaRemove(note, kind, item) {
            setRemovingMedia({ noteId: note.id, kind: kind, id: item.id, name: item.name });
          }

          function cancelMediaRemove() {
            const current = removingMedia;
            setRemovingMedia(null);
            if (!current) return;
            window.setTimeout(function () {
              const target = mediaRemoveRefs.current.get(current.noteId + ':' + current.kind + ':' + current.id);
              if (target) target.focus();
            }, 0);
          }

          async function removeStoredAttachment(noteId, kind, attachmentId) {
            const result = store.removeAttachment(noteId, kind, attachmentId);
            if (!result || !result.ok) {
              setRemovingMedia(null);
              if (result && (result.error === 'read' || result.error === 'write')) flashStorageError(result);
              else flash(t('attachmentRemoveFailed'), 'error');
              window.setTimeout(function () { focusNoteAction(noteId); }, 0);
              return;
            }
            if (previewImage && previewImage.id === attachmentId) setPreviewImage(null);
            setRemovingMedia(null);
            let cleaned = true;
            try {
              await imageStoreDelete([attachmentId]);
            } catch (_error) {
              cleaned = false;
            }
            if (!mountedRef.current) return;
            if (cleaned) {
              flash(t('attachmentRemoved'), 'success');
            } else {
              setCleanupIds(function (previous) {
                return previous.indexOf(attachmentId) === -1 ? previous.concat(attachmentId) : previous;
              });
              flash(t('attachmentRemovedCleanupFailed'), 'error');
            }
            window.setTimeout(function () { focusNoteAction(noteId); }, 0);
          }

          async function retryAttachmentCleanup() {
            if (cleanupIds.length === 0) return;
            const failed = [];
            for (const id of cleanupIds) {
              try {
                await imageStoreDelete([id]);
              } catch (_error) {
                failed.push(id);
              }
            }
            if (!mountedRef.current) return;
            setCleanupIds(failed);
            if (failed.length === 0) flash(t('attachmentCleanupDone'), 'success');
            else flash(t('attachmentCleanupStillFailed'), 'error');
          }

          function renderMediaRemove(note, kind, item) {
            const key = note.id + ':' + kind + ':' + item.id;
            const label = t(kind + 'Remove', { name: item.name });
            const expanded = removingMedia !== null && removingMedia.noteId === note.id && removingMedia.kind === kind && removingMedia.id === item.id;
            return h('button', {
              type: 'button', className: 'ic-media-remove',
              'aria-label': label, title: label, 'aria-expanded': expanded,
              ref: function (element) { registerMediaRemoveRef(key, element); },
              onClick: function () { requestMediaRemove(note, kind, item); },
            }, '×');
          }

          function deleteNote(id) {
            const index = filtered.findIndex(function (note) { return note.id === id; });
            const neighbor = index >= 0 ? (filtered[index + 1] || filtered[index - 1]) : null;
            const imageIds = index >= 0 && filtered[index].images ? filtered[index].images.map(function (image) { return image.id; }) : [];
            const attachmentIds = index >= 0 ? collectAttachmentIds(filtered[index]) : [];
            const result = store.remove(id);
            if (!flashStorageError(result)) {
              if (attachmentIds.length > 0) void imageStoreDelete(attachmentIds).catch(function () {});
              if (previewImage && imageIds.indexOf(previewImage.id) !== -1) setPreviewImage(null);
              if (removingMedia && removingMedia.noteId === id) setRemovingMedia(null);
              setDeletingId(null);
              if (editingId === id) {
                discardEditPending();
                setEditingId(null);
                setEditText('');
              }
              if (keywordEditId === id) {
                setKeywordEditId(null);
                setKeywordEditError('');
              }
              flash(t('deleted'), 'info');
              window.setTimeout(function () {
                if (neighbor) focusNoteAction(neighbor.id);
                else if (draftRef.current) draftRef.current.focus();
              }, 0);
            }
          }

          function clearFilters() {
            setQuery('');
            setDate('');
          }

          function exportBackup() {
            const result = store.exportJson();
            if (!result.ok) {
              flashStorageError(result);
              return;
            }
            if (notes.length === 0) {
              flash(t('exportEmpty'), 'info');
              return;
            }
            try {
              const blob = new Blob([result.json], { type: 'application/json;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement('a');
              anchor.href = url;
              anchor.download = 'inspiration-collector-backup-' + slashFileStamp(new Date()) + '.json';
              document.body.appendChild(anchor);
              anchor.click();
              anchor.remove();
              window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
              flash(t('exportSuccess'), 'success');
            } catch (error) {
              flash(t('exportFailed', { message: error && error.message ? error.message : String(error) }), 'error');
            }
          }

          async function importFile(event) {
            const input = event.target;
            const file = input.files && input.files[0];
            input.value = '';
            if (!file) return;
            let text;
            try { text = await file.text(); } catch (_error) { flash(t('importReadFailed'), 'error'); return; }
            const result = store.importJson(text);
            if (!result.ok) {
              if (result.error === 'read' || result.error === 'write') flashStorageError(result);
              else flash(t('importFailed'), 'error');
              return;
            }
            if (result.count > 0 && result.conflicts > 0) {
              flash(t('importSuccessConflicts', { count: result.count, conflicts: result.conflicts }), 'warning');
            } else if (result.count > 0) {
              flash(t('importSuccess', { count: result.count }), 'success');
            } else if (result.conflicts > 0) {
              flash(t('importConflictOnly', { conflicts: result.conflicts }), 'warning');
            } else {
              flash(t('importNoNew'), 'info');
            }
          }

          function handleDraftKeyDown(event) {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              if (!savingDraftRef.current) saveDraft();
            }
          }

          function handleEditKeyDown(event, id) {
            if (savingEditRef.current) return;
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              void saveEdit(id);
            } else if (event.key === 'Escape') {
              event.preventDefault();
              cancelEdit();
            }
          }

          function handleKeywordEditKeyDown(event, id) {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              saveKeywordEdit(id);
            } else if (event.key === 'Escape') {
              event.preventDefault();
              cancelKeywordEdit();
            }
          }

          function renderVoicePanel() {
            if (phase === 'requesting') {
              return h('div', { className: 'ic-voice-panel' },
                h('div', { className: 'ic-voice-row' },
                  h('div', { className: 'ic-voice-status', role: 'status' }, h('span', { className: 'ic-dot', 'data-pulse': 'true', 'aria-hidden': true }), h('span', null, t('voiceRequesting'))),
                  h('button', { type: 'button', className: 'ic-link', onClick: cancelVoice }, t('voiceCancel'))));
            }
            if (phase === 'recording') {
              return h('div', { className: 'ic-voice-panel' },
                h('div', { className: 'ic-voice-row' },
                  h('div', { className: 'ic-voice-status' }, h('span', { className: 'ic-dot', 'data-pulse': 'true', 'aria-hidden': true }), h('span', { role: 'status' }, t('voiceRecordingLabel')), h('span', { 'aria-hidden': true, style: { fontVariantNumeric: 'tabular-nums' } }, formatElapsed(elapsed))),
                  h('button', { type: 'button', className: 'ic-link', onClick: cancelVoice }, t('voiceCancel'))));
            }
            if (phase === 'transcribing') {
              return h('div', { className: 'ic-voice-panel' },
                h('div', { className: 'ic-voice-row' },
                  h('div', { className: 'ic-voice-status', role: 'status' }, h('span', { className: 'ic-dot', 'data-pulse': 'true', 'aria-hidden': true }), h('span', null, t('voiceTranscribing'))),
                  h('button', { type: 'button', className: 'ic-link', onClick: cancelVoice }, t('voiceCancel'))));
            }
            if (phase === 'preparing') {
              const prep = localProvider && localProvider.preparation;
              const prepName = prep && prep.phase;
              let text = t('voicePreparing');
              if (prepName === 'downloading') {
                const total = Number(prep.totalBytes);
                const done = Number(prep.completedBytes);
                text = Number.isFinite(total) && total > 0
                  ? t('voiceDownload', { percent: Math.max(0, Math.min(100, Math.round(done / total * 100))) })
                  : t('voicePreparing');
              } else if (prepName === 'checking') text = t('voiceChecking');
              else if (prepName === 'loading') text = t('voiceLoading');
              else if (prepName === 'waking') text = t('voiceWaking');
              else if (prepName === 'cancelling') text = t('voiceCancelling');
              const total = Number(prep && prep.totalBytes);
              const done = Number(prep && prep.completedBytes);
              const progress = Number.isFinite(total) && total > 0 && Number.isFinite(done) ? Math.max(0, Math.min(100, Math.round(done / total * 100))) : null;
              return h('div', { className: 'ic-voice-panel' },
                h('div', { className: 'ic-voice-row' },
                  h('div', { className: 'ic-voice-status', role: 'status' }, h('span', { className: 'ic-dot', 'data-pulse': 'true', 'aria-hidden': true }), h('span', null, text)),
                  h('button', { type: 'button', className: 'ic-link', onClick: cancelPreparation }, t('voiceCancel'))),
                h('div', { className: 'ic-progress', role: 'progressbar', 'aria-label': t('voicePreparing'), 'aria-valuemin': 0, 'aria-valuemax': 100, ...(progress === null ? {} : { 'aria-valuenow': progress }) },
                  h('span', { 'data-indeterminate': progress === null ? 'true' : undefined, style: progress === null ? undefined : { width: progress + '%' } })));
            }
            if (!voiceMsg) return null;
            if (voiceMsg.kind === 'setup') {
              return h('div', { className: 'ic-voice-panel', role: 'status' },
                h('div', { className: 'ic-setup-title' }, t('voiceSetup')),
                h('div', null, t('voiceSetupHint')),
                h('div', { className: 'ic-voice-actions' },
                  h('button', { type: 'button', className: 'ic-btn ic-btn-small ic-btn-primary', onClick: prepareLocal }, t('voicePrepare')),
                  h('button', { type: 'button', className: 'ic-link', onClick: function () { setVoiceMsg(null); } }, t('voiceDismiss'))));
            }
            return h('div', { className: 'ic-voice-panel', 'data-tone': voiceMsg.kind === 'error' ? 'error' : undefined, role: voiceMsg.kind === 'error' ? 'alert' : 'status' },
              h('div', { className: 'ic-voice-row' },
                h('span', null, voiceMsg.text),
                h('button', { type: 'button', className: 'ic-link', onClick: function () { setVoiceMsg(null); } }, t('close'))));
          }

          const micLabel = phase === 'recording' ? t('voiceStop') : t('voiceIdle');
          const micDisabled = phase === 'requesting' || phase === 'transcribing' || phase === 'preparing';
          const microphoneButton = h('button', {
            type: 'button',
            className: 'ic-btn' + (phase === 'recording' ? ' ic-btn-stop' : ''),
            'aria-label': micLabel,
            'aria-pressed': phase === 'recording',
            disabled: micDisabled,
            onClick: handleMicClick,
          }, phase === 'recording' ? h(StopIcon) : h(MicrophoneIcon), h('span', null, micLabel));

          const input = h('input', { ref: fileRef, className: 'ic-file', type: 'file', accept: 'application/json,.json', onChange: importFile, tabIndex: -1, 'aria-hidden': true });
          const imageInput = h('input', {
            ref: imageInputRef, className: 'ic-file', type: 'file', accept: IMAGE_TYPES.join(','),
            multiple: true, onChange: handleImagePick, tabIndex: -1, 'aria-hidden': true,
          });
          const videoInput = h('input', {
            ref: videoInputRef, className: 'ic-file', type: 'file', accept: VIDEO_ACCEPT,
            multiple: true, onChange: handleVideoPick, tabIndex: -1, 'aria-hidden': true,
          });
          const audioInput = h('input', {
            ref: audioInputRef, className: 'ic-file', type: 'file', accept: AUDIO_ACCEPT,
            multiple: true, onChange: handleAudioPick, tabIndex: -1, 'aria-hidden': true,
          });
          const editImageInput = h('input', {
            ref: editImageInputRef, className: 'ic-file', type: 'file', accept: IMAGE_TYPES.join(','),
            multiple: true, onChange: handleEditImagePick, tabIndex: -1, 'aria-hidden': true,
          });
          const editVideoInput = h('input', {
            ref: editVideoInputRef, className: 'ic-file', type: 'file', accept: VIDEO_ACCEPT,
            multiple: true, onChange: handleEditVideoPick, tabIndex: -1, 'aria-hidden': true,
          });
          const editAudioInput = h('input', {
            ref: editAudioInputRef, className: 'ic-file', type: 'file', accept: AUDIO_ACCEPT,
            multiple: true, onChange: handleEditAudioPick, tabIndex: -1, 'aria-hidden': true,
          });

          function renderPendingAttachments(scope) {
            const images = scope === 'edit' ? pendingEditImages : pendingImages;
            const videos = scope === 'edit' ? pendingEditVideos : pendingVideos;
            const audios = scope === 'edit' ? pendingEditAudios : pendingAudios;
            const isSaving = isScopeSaving(scope);
            const hasPending = images.length > 0 || videos.length > 0 || audios.length > 0;
            if (!hasPending) return null;
            const hintKey = scope === 'edit' ? 'editAttachmentHint' : (normalizeText(draft) === '' ? 'attachmentNeedsText' : 'attachmentLocalHint');
            const sections = [
              h('div', { key: 'attachments-hint', className: 'ic-composer-hint-note' }, t(hintKey)),
            ];
            if (images.length > 0) {
              sections.push(h('div', { key: 'images', className: 'ic-pending-images', role: 'group', 'aria-label': t('imagePendingLabel') },
                images.map(function (image) {
                  return h('div', { key: image.id, className: 'ic-pending-image' },
                    h('img', { src: image.url, alt: image.name || t('imageAlt') }),
                    h('button', {
                      type: 'button', className: 'ic-pending-remove', disabled: isSaving,
                      'aria-label': t('imageRemove', { name: image.name }), title: t('imageRemove', { name: image.name }),
                      onClick: function () { removePendingAttachment(scope, 'image', image.id); },
                    }, '×'));
                })));
            }
            if (videos.length > 0) {
              sections.push(h('div', { key: 'videos', className: 'ic-pending-media-list', role: 'group', 'aria-label': t('videoPendingLabel') },
                videos.map(function (video) {
                  return h('div', { key: video.id, className: 'ic-pending-video-card' },
                    h('div', { className: 'ic-pending-video-frame' },
                      h('video', { src: video.url, muted: true, playsInline: true, preload: 'metadata', 'aria-hidden': true })),
                    h('span', { className: 'ic-pending-video-name', title: video.name }, video.name),
                    h('button', {
                      type: 'button', className: 'ic-pending-remove', disabled: isSaving,
                      'aria-label': t('videoRemove', { name: video.name }), title: t('videoRemove', { name: video.name }),
                      onClick: function () { removePendingAttachment(scope, 'video', video.id); },
                    }, '×'));
                })));
            }
            if (audios.length > 0) {
              sections.push(h('div', { key: 'audios', className: 'ic-pending-media-list', role: 'group', 'aria-label': t('audioPendingLabel') },
                audios.map(function (audio) {
                  return h('div', { key: audio.id, className: 'ic-pending-audio-card' },
                    h(MusicIcon, { size: 16 }),
                    h('span', { className: 'ic-pending-clip-name', title: audio.name }, audio.name),
                    h('button', {
                      type: 'button', className: 'ic-pending-remove', disabled: isSaving,
                      'aria-label': t('audioRemove', { name: audio.name }), title: t('audioRemove', { name: audio.name }),
                      onClick: function () { removePendingAttachment(scope, 'audio', audio.id); },
                    }, '×'));
                })));
            }
            return sections;
          }

          function renderEditBox(note) {
            const imageCount = (Array.isArray(note.images) ? note.images.length : 0) + pendingEditImages.length;
            const videoCount = (Array.isArray(note.videos) ? note.videos.length : 0) + pendingEditVideos.length;
            const audioCount = (Array.isArray(note.audios) ? note.audios.length : 0) + pendingEditAudios.length;
            return h('div', { className: 'ic-edit' },
              h('textarea', {
                ref: editBoxRef, value: editText, 'aria-label': t('edit'), readOnly: savingEdit,
                onChange: function (event) { if (!savingEditRef.current) setEditText(event.target.value); },
                onKeyDown: function (event) { handleEditKeyDown(event, note.id); },
                onPaste: function (event) { handlePasteImages('edit', event); },
              }),
              renderPendingAttachments('edit'),
              h('div', { className: 'ic-edit-attachments', role: 'group', 'aria-label': t('editAttachmentsLabel') },
                h('button', {
                  type: 'button', className: 'ic-btn ic-btn-small', onClick: openEditImagePicker,
                  disabled: savingEdit || imageCount >= MAX_IMAGES_PER_NOTE,
                  title: t('addImagesTitle'), 'aria-label': t('addImages'),
                }, h(ImageIcon), h('span', null, t('addImages'))),
                h('button', {
                  type: 'button', className: 'ic-btn ic-btn-small', onClick: openEditVideoPicker,
                  disabled: savingEdit || videoCount >= MAX_VIDEOS_PER_NOTE,
                  title: t('addVideosTitle'), 'aria-label': t('addVideos'),
                }, h(VideoIcon), h('span', null, t('addVideos'))),
                h('button', {
                  type: 'button', className: 'ic-btn ic-btn-small', onClick: openEditAudioPicker,
                  disabled: savingEdit || audioCount >= MAX_AUDIOS_PER_NOTE,
                  title: t('addAudiosTitle'), 'aria-label': t('addAudios'),
                }, h(MusicIcon), h('span', null, t('addAudios')))),
              editImageInput, editVideoInput, editAudioInput,
              h('div', { className: 'ic-edit-footer' },
                h('button', { type: 'button', className: 'ic-link', disabled: savingEdit, onClick: cancelEdit }, t('cancelEdit')),
                h('button', {
                  type: 'button', className: 'ic-btn ic-btn-small ic-btn-primary',
                  disabled: savingEdit || normalizeText(editText) === '',
                  onClick: function () { void saveEdit(note.id); },
                }, savingEdit ? t('attachmentSaving') : t('saveEdit'))));
          }

          function renderKeywordEditor(note) {
            return h('div', { className: 'ic-kw-editor' },
              h('label', { className: 'ic-kw-field' },
                h('span', null, t('keywordsThemeLabel')),
                h('input', {
                  ref: themeInputRef, className: 'ic-kw-input', type: 'text', value: themeDraft,
                  placeholder: t('keywordsThemePlaceholder'), maxLength: 32,
                  onChange: function (event) { setThemeDraft(event.target.value); },
                  onKeyDown: function (event) { handleKeywordEditKeyDown(event, note.id); },
                })),
              h('label', { className: 'ic-kw-field' },
                h('span', null, t('keywordsListLabel')),
                h('input', {
                  className: 'ic-kw-input', type: 'text', value: keywordsDraft,
                  placeholder: t('keywordsListPlaceholder'), maxLength: 160,
                  onChange: function (event) { setKeywordsDraft(event.target.value); },
                  onKeyDown: function (event) { handleKeywordEditKeyDown(event, note.id); },
                })),
              keywordEditError ? h('div', { className: 'ic-kw-error', role: 'alert' }, keywordEditError) : null,
              h('div', { className: 'ic-edit-footer' },
                h('button', { type: 'button', className: 'ic-link', onClick: function () { reextractNote(note.id); } }, t('keywordsRegenerate')),
                h('button', { type: 'button', className: 'ic-link', onClick: cancelKeywordEdit }, t('cancelEdit')),
                h('button', { type: 'button', className: 'ic-btn ic-btn-small ic-btn-primary ic-kw-save', onClick: function () { saveKeywordEdit(note.id); } }, t('keywordsSave'))));
          }

          function renderKeywordBlock(note, jobKind) {
            const content = [];
            const hasWords = note.theme !== '' || note.keywords.length > 0;
            const waiting = jobKind !== null || (note.keywordsState === 'idle' && autoExtract && !note.keywordsManual);
            if (note.theme !== '') content.push(h('h2', { key: 'theme', className: 'ic-theme' }, note.theme));
            if (note.keywords.length > 0) {
              content.push(h('div', { key: 'keywords', className: 'ic-keywords' }, note.keywords.map(function (word) {
                const active = isKeywordActive(query, word);
                return h('button', {
                  key: word, type: 'button', className: 'ic-keyword',
                  title: t('keywordsSearchTitle', { word: word }),
                  'aria-pressed': active,
                  onClick: function () { searchKeyword(word); },
                }, word);
              })));
            }
            if (waiting) {
              content.push(h('div', { key: 'waiting', className: 'ic-kw-state', role: 'status' },
                h('span', { className: 'ic-dot', 'data-pulse': 'true', 'aria-hidden': true }),
                h('span', null, t(jobKind === 'manual' ? 'keywordsReextracting' : 'keywordsPending'))));
            }
            if (note.keywordsState === 'error') {
              content.push(h('div', { key: 'error', className: 'ic-kw-state', 'data-tone': 'error', role: 'alert' },
                h('span', null, t('keywordsFailed', { message: note.keywordsError || t('keywordsFailedUnknown') })),
                h('button', { type: 'button', className: 'ic-link', onClick: function () { reextractNote(note.id); } }, t('keywordsRetry'))));
            }
            if (note.keywordsStale) {
              content.push(h('div', { key: 'stale', className: 'ic-kw-alert', role: 'status' },
                h('span', null, t('keywordsStale')),
                h('button', { type: 'button', className: 'ic-link', onClick: function () { reextractNote(note.id); } }, t('keywordsRegenerate')),
                h('button', { type: 'button', className: 'ic-link', onClick: function () { keepKeywords(note.id); } }, t('keywordsKeep'))));
            }
            if (!hasWords && !waiting && note.keywordsState !== 'error') {
              if (!autoExtract) {
                content.push(h('div', { key: 'empty', className: 'ic-kw-state' },
                  h('span', null, t('keywordsOff')),
                  h('button', { type: 'button', className: 'ic-link', onClick: function () { reextractNote(note.id); } }, t('keywordsNow'))));
              } else if (note.keywordsManual) {
                content.push(h('div', { key: 'empty', className: 'ic-kw-state' },
                  h('span', null, t('keywordsEmpty')),
                  h('button', { type: 'button', className: 'ic-link', onClick: function () { startKeywordEdit(note); } }, t('keywordsAdd'))));
              }
            }
            return content;
          }

          const list = filtered.length === 0
            ? h('div', { className: 'ic-empty' },
                h('span', { className: 'ic-empty-mark' }, h(Icon, { size: 26 })),
                h('p', { className: 'ic-empty-title' }, notes.length === 0 ? t('emptyTitle') : t('noResultsTitle')),
                h('p', { className: 'ic-empty-body' }, notes.length === 0 ? t('emptyBody') : t('noResultsBody')),
                hasFilters ? h('button', { type: 'button', className: 'ic-link', onClick: clearFilters }, t('clearFilters')) : null)
            : filtered.map(function (note) {
                const isEditing = editingId === note.id;
                const isEditingKeywords = keywordEditId === note.id;
                const isDeleting = deletingId === note.id;
                const jobKind = jobs[note.id] || null;
                const actionsHidden = isEditing || isEditingKeywords;
                const accent = accentMap.get(note.id) || noteAccent(note);
                return h('article', {
                  key: note.id, className: 'ic-note', 'data-note-id': note.id,
                  'data-accent': accent.name, style: { '--ic-accent': accent.color },
                },
                  h('div', { className: 'ic-note-top' },
                    h('div', { className: 'ic-note-keywords' },
                      isEditingKeywords ? renderKeywordEditor(note) : renderKeywordBlock(note, jobKind)),
                    h('div', { className: 'ic-note-side' },
                      h('time', { className: 'ic-note-time', dateTime: new Date(note.createdAt).toISOString() },
                        formatTimestamp(note.createdAt),
                        note.updatedAt > note.createdAt ? h('small', null, '· ' + t('edited')) : null),
                      actionsHidden ? null : h('div', { className: 'ic-note-actions' },
                        h('button', {
                          type: 'button', className: 'ic-link', disabled: jobKind !== null,
                          onClick: function () { reextractNote(note.id); },
                        }, t('keywordsRegenerate')),
                        h('button', {
                          type: 'button', className: 'ic-link', onClick: function () { startKeywordEdit(note); },
                          'aria-label': t('keywordsEdit') + ' ' + formatTimestamp(note.createdAt),
                          ref: function (element) {
                            if (element) keywordActionRefs.current.set(note.id, element);
                            else keywordActionRefs.current.delete(note.id);
                          },
                        }, t('keywordsEdit')),
                        h('button', {
                          type: 'button', className: 'ic-link', onClick: function () { startEdit(note); },
                          'aria-label': t('edit') + ' ' + formatTimestamp(note.createdAt),
                          ref: function (element) {
                            if (element) noteActionRefs.current.set(note.id, element);
                            else noteActionRefs.current.delete(note.id);
                          },
                        }, t('edit')),
                        isDeleting
                          ? [h('button', { key: 'confirm', ref: confirmDeleteRef, type: 'button', className: 'ic-link ic-danger', onClick: function () { deleteNote(note.id); } }, t('deleteConfirm')),
                             h('button', { key: 'cancel', type: 'button', className: 'ic-link', onClick: function () { cancelDelete(note.id); } }, t('cancelEdit'))]
                          : h('button', { type: 'button', className: 'ic-link ic-danger', onClick: function () { requestDelete(note.id); }, 'aria-label': t('delete') + ' ' + formatTimestamp(note.createdAt) }, t('delete'))))),
                  isEditing
                    ? renderEditBox(note)
                    : h('p', { className: 'ic-note-text' }, note.text),
                  note.images && note.images.length > 0
                    ? h('div', { className: 'ic-note-images', role: 'group', 'aria-label': t('imageAlt') },
                        note.images.map(function (image) {
                          return h('div', { key: image.id, className: 'ic-saved-media ic-saved-media-image' },
                            h(StoredImage, { image: image, t: t, onPreview: setPreviewImage }),
                            renderMediaRemove(note, 'image', image));
                        }))
                    : null,
                  note.videos && note.videos.length > 0
                    ? h('div', { className: 'ic-note-videos', role: 'group', 'aria-label': t('videoLabel') },
                        note.videos.map(function (video) {
                          return h('div', { key: video.id, className: 'ic-saved-media' },
                            h(StoredVideo, { video: video, t: t }),
                            renderMediaRemove(note, 'video', video));
                        }))
                    : null,
                  note.audios && note.audios.length > 0
                    ? h('div', { className: 'ic-note-audios', role: 'group', 'aria-label': t('audioLabel') },
                        note.audios.map(function (audio) {
                          return h('div', { key: audio.id, className: 'ic-saved-media ic-saved-media-audio' },
                            h(StoredAudio, { audio: audio, t: t }),
                            renderMediaRemove(note, 'audio', audio));
                        }))
                    : null,
                  removingMedia && removingMedia.noteId === note.id
                    ? h('div', { className: 'ic-media-confirm', role: 'group', 'aria-label': t('attachmentRemoveConfirm') },
                        h('span', { className: 'ic-media-confirm-text' }, t('attachmentRemovePrompt', { name: removingMedia.name })),
                        h('button', {
                          ref: confirmMediaRef, type: 'button', className: 'ic-link ic-danger',
                          'aria-label': t('attachmentRemoveConfirmName', { name: removingMedia.name }),
                          onClick: function () { void removeStoredAttachment(note.id, removingMedia.kind, removingMedia.id); },
                        }, t('attachmentRemoveConfirm')),
                        h('button', { type: 'button', className: 'ic-link', onClick: cancelMediaRemove }, t('cancelEdit')))
                    : null);
              });

          return h('div', { className: 'ic-root' },
            h('style', null, CSS),
            h('div', { className: 'ic-shell' },
              h('header', { className: 'ic-header' },
                h('div', { className: 'ic-heading' },
                  h('span', { className: 'ic-mark' }, h(Icon, { size: 26 })),
                  h('div', null, h('h1', { className: 'ic-title' }, t('title')), h('p', { className: 'ic-subtitle' }, t('subtitle')))),
                h('div', { className: 'ic-header-actions' },
                  h('button', {
                    type: 'button', className: 'ic-switch', role: 'switch', 'aria-checked': autoExtract,
                    'aria-label': t('autoExtract'), title: t(autoExtract ? 'autoExtractHintOn' : 'autoExtractHintOff'),
                    onClick: toggleAutoExtract,
                  },
                  h('span', { className: 'ic-switch-track', 'aria-hidden': true }, h('span', { className: 'ic-switch-thumb' })),
                  h('span', null, t('autoExtract'))),
                  h('button', { type: 'button', className: 'ic-btn ic-btn-small', onClick: function () { if (fileRef.current) fileRef.current.click(); } }, t('import')),
                  h('button', { type: 'button', className: 'ic-btn ic-btn-small', onClick: exportBackup }, t('export')),
                  input, imageInput, videoInput, audioInput)),
              h('section', { className: 'ic-composer', 'aria-label': t('title') },
                h('textarea', {
                  ref: draftRef, value: draft, rows: 4,
                  placeholder: t('placeholder'), 'aria-label': t('placeholder'), readOnly: savingDraft,
                  onChange: function (event) { if (!savingDraftRef.current) setDraft(event.target.value); },
                  onKeyDown: handleDraftKeyDown,
                  onPaste: function (event) { handlePasteImages('main', event); },
                }),
                renderPendingAttachments('main'),
                renderVoicePanel(),
                h('div', { className: 'ic-composer-footer' },
                  h('span', { className: 'ic-hint-stack' },
                    h('span', { className: 'ic-hint' }, saveHint),
                    h('span', { className: 'ic-hint ic-ai-hint' }, t(autoExtract ? 'autoExtractHintOn' : 'autoExtractHintOff'))),
                  h('div', { className: 'ic-footer-actions' },
                    h('button', {
                      type: 'button', className: 'ic-btn', onClick: openImagePicker,
                      disabled: savingDraft || busy || pendingImages.length >= MAX_IMAGES_PER_NOTE,
                      title: t('addImagesTitle'), 'aria-label': t('addImages'),
                    }, h(ImageIcon), h('span', null, t('addImages'))),
                    h('button', {
                      type: 'button', className: 'ic-btn', onClick: openVideoPicker,
                      disabled: savingDraft || busy || pendingVideos.length >= MAX_VIDEOS_PER_NOTE,
                      title: t('addVideosTitle'), 'aria-label': t('addVideos'),
                    }, h(VideoIcon), h('span', null, t('addVideos'))),
                    h('button', {
                      type: 'button', className: 'ic-btn', onClick: openAudioPicker,
                      disabled: savingDraft || busy || pendingAudios.length >= MAX_AUDIOS_PER_NOTE,
                      title: t('addAudiosTitle'), 'aria-label': t('addAudios'),
                    }, h(MusicIcon), h('span', null, t('addAudios'))),
                    microphoneButton,
                    h('button', { type: 'button', className: 'ic-btn ic-btn-primary', disabled: normalizeText(draft) === '' || busy || savingDraft, onClick: saveDraft }, savingDraft ? t('attachmentSaving') : t('save'))))),
              banner ? h('div', { className: 'ic-message', 'data-tone': banner.tone, role: banner.tone === 'error' ? 'alert' : 'status' },
                h('span', null, banner.text),
                h('button', { type: 'button', className: 'ic-link', onClick: function () { setBanner(null); } }, t('close'))) : null,
              cleanupIds.length > 0
                ? h('div', { className: 'ic-message', 'data-tone': 'warning', role: 'status' },
                    h('span', null, t('attachmentCleanupPending', { count: cleanupIds.length })),
                    h('button', { type: 'button', className: 'ic-link', onClick: function () { void retryAttachmentCleanup(); } }, t('attachmentCleanupRetry')))
                : null,
              h('div', { className: 'ic-toolbar', role: 'search' },
                h('div', { className: 'ic-search' }, h(SearchIcon),
                  h('input', { type: 'search', value: query, placeholder: t('searchPlaceholder'), 'aria-label': t('searchPlaceholder'), onChange: function (event) { setQuery(event.target.value); } })),
                h('div', { className: 'ic-date-box' },
                  h('input', { type: 'date', value: date, 'aria-label': t('dateLabel'), onChange: function (event) { setDate(event.target.value); } }),
                  date !== '' ? h('button', { type: 'button', className: 'ic-link', onClick: function () { setDate(''); }, 'aria-label': t('clearDate') }, t('clearDate')) : null)),
              h('div', { className: 'ic-toolbar-meta' },
                h('span', null, hasFilters ? t('resultCount', { count: filtered.length }) : t('noteCount', { count: notes.length })),
                h('div', { className: 'ic-toolbar-meta-actions' },
                  hasFilters ? h('button', { type: 'button', className: 'ic-link', onClick: clearFilters }, t('clearFilters')) : null,
                  h('div', { className: 'ic-layout-switch', role: 'group', 'aria-label': t('layoutLabel') },
                    h('button', {
                      type: 'button', className: 'ic-layout-btn', 'aria-pressed': layout === 'vertical',
                      title: t('layoutVerticalTitle'),
                      onClick: function () { chooseLayout('vertical'); },
                    }, t('layoutVertical')),
                    h('button', {
                      type: 'button', className: 'ic-layout-btn', 'aria-pressed': layout === 'horizontal',
                      title: t('layoutHorizontalTitle'),
                      onClick: function () { chooseLayout('horizontal'); },
                    }, t('layoutHorizontal'))))),
              h('div', { className: 'ic-list', 'data-layout': layout }, list)),
            previewImage ? h(ImageLightbox, { key: previewImage.id, image: previewImage, t: t, onClose: closePreview }) : null);
        }

        function SidebarIcon(props) {
          const size = props.size || 16;
          return h(Icon, { size: size });
        }

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 30, label: () => ctx.locale.bind(NS)('nav'),
        }, SidebarIcon));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, InspirationPage));
      }

      return {
        inject: ['slots', 'locale', 'remote'],
        apply: apply,
        __testing: {
          STORE_KEY: STORE_KEY,
          LAYOUT_KEY: LAYOUT_KEY,
          normalizeLayoutMode: normalizeLayoutMode,
          readLayoutMode: readLayoutMode,
          writeLayoutMode: writeLayoutMode,
          resolveLayoutChoice: resolveLayoutChoice,
          isKeywordActive: isKeywordActive,
          LEGACY_KEY: LEGACY_KEY,
          LEGACY_BACKUP_KEY: LEGACY_BACKUP_KEY,
          normalizeNote: normalizeNote,
          normalizeKeywords: normalizeKeywords,
          normalizeImages: normalizeImages,
          normalizeVideos: normalizeVideos,
          normalizeAudios: normalizeAudios,
          normalizeMediaType: normalizeMediaType,
          collectAttachmentIds: collectAttachmentIds,
          planAttachmentAdd: planAttachmentAdd,
          collectClipboardImages: collectClipboardImages,
          clipboardEntryFile: clipboardEntryFile,
          imageExtensionForType: imageExtensionForType,
          pasteImageStamp: pasteImageStamp,
          mergeCleanupIds: mergeCleanupIds,
          deleteAttachmentBlobs: deleteAttachmentBlobs,
          imageTypeSupported: imageTypeSupported,
          videoTypeSupported: videoTypeSupported,
          audioTypeSupported: audioTypeSupported,
          MAX_IMAGES_PER_NOTE: MAX_IMAGES_PER_NOTE,
          MAX_IMAGE_BYTES: MAX_IMAGE_BYTES,
          MAX_VIDEOS_PER_NOTE: MAX_VIDEOS_PER_NOTE,
          MAX_VIDEO_BYTES: MAX_VIDEO_BYTES,
          MAX_AUDIOS_PER_NOTE: MAX_AUDIOS_PER_NOTE,
          MAX_AUDIO_BYTES: MAX_AUDIO_BYTES,
          VIDEO_TYPES: VIDEO_TYPES,
          AUDIO_TYPES: AUDIO_TYPES,
          NOTE_PALETTE: NOTE_PALETTE,
          noteColorIndex: noteColorIndex,
          noteAccent: noteAccent,
          buildNoteAccentMap: buildNoteAccentMap,
          imageStorePut: imageStorePut,
          imageStoreGet: imageStoreGet,
          imageStoreDelete: imageStoreDelete,
          sortNotes: sortNotes,
          createStore: createStore,
          filterNotes: filterNotes,
          createExtractionRunner: createExtractionRunner,
          EXTRACTION_CONTRIBUTION: EXTRACTION_CONTRIBUTION,
          localDateKey: localDateKey,
          encodeWave: encodeWave,
          audioBase64: audioBase64,
          RecordingError: RecordingError,
          pickLocalProvider: pickLocalProvider,
          formatMessage: formatMessage,
        },
      };
    },
  });
})();
