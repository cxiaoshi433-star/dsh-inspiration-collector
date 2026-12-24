# 灵感收集器 · dsh-inspiration-collector

一个给 **DeepSeek Harness（DSH）** 用的本地优先灵感收件箱：灵感一来，打开左侧的「灵感收集器」，打字或说一句话，内容就按时间倒序留在本机。不分类，不等 AI，不上传笔记。

GitHub 仓库：<https://github.com/cxiaoshi433-star/dsh-inspiration-collector>

> [English README](README.en.md)

## 它能做什么

- **手动输入**：多行文本框，`Ctrl + Enter` 或点「记下」保存。
- **语音转文字**：使用 DSH 自带的「语音输入」服务；收集器只选择本机 `sensevoice-local`，不调用云端识别。转写结果进入可编辑的输入框，确认后才保存。
- **不保存录音**：录音只在内存里用于当次转写；不写音频文件，不把音频附到笔记里。
- **只有时间线**：新记录在前，不提供标签、文件夹、AI 分类或自动摘要。
- **找得回来**：搜索记录正文；用日历选一天，只看那天的记录；搜索和日期可以同时使用。
- **可修正**：每条记录都能编辑、确认删除。
- **可带走**：导出 JSON 备份；导入自己或旧版「灵感标签墙」的 JSON，按 id 合并，不删除已有记录。
- **旧记录迁移**：启动时读取旧版插件留下的 `dsh.inspiration-wall.v1` 数据，保留原始 id、正文与 `createdAt`/`updatedAt`，并在 `dsh.inspiration-collector.legacy-backup.v1` 留一份原始备份。旧键永远不改；迁移只做一次，删掉迁入的记录不会被重新导入。

## 安装

### 从 GitHub 获取源码

```powershell
git clone https://github.com/cxiaoshi433-star/dsh-inspiration-collector.git
cd dsh-inspiration-collector
```

### 安装到 DSH

1. 打开 DSH 的「插件」页。
2. 选择添加插件的本地目录安装入口，选中 `dsh-inspiration-collector` 整个目录（含 `package.json` 的那一层）。
3. 确认「灵感收集器」出现在已安装插件中，并且启用。
4. 左侧栏会出现一个带对话气泡和闪光的图标，点开就是收集页。

也可以用 DSH 的 `plugin_manager` 工具对本地目录执行 `install_bundle`。这是本地目录插件，不需要运行 `npm install`，没有构建步骤，没有安装脚本。

### 启用语音（可选，但这是完整功能的必需项）

收集器**不重复实现语音识别**，它调用 DSH 官方「语音输入」插件的 Host 服务。请先：

1. 在 DSH「插件」页启用官方自带的 **语音输入**。当前验证版本是 DSH `0.3.0-rc.5`。
2. 打开「灵感收集器」，点「语音转文字」。第一次会提示准备本地语音模型（约 241 MB）。
3. 点「准备本地语音」，等待下载和校验完成。之后在同一台电脑上可以离线转写，音频不离开本机。

收集器只调用 `sensevoice-local`，**不会修改你在聊天输入框里选择的全局语音供应方**。如果官方的本地语音供应方不可用，收集器会提示原因，不会偷偷改用云端。

## 使用

1. 在左侧栏点「灵感收集器」。
2. 在文本框里打字；或点「语音转文字」开始说，再点「停止并转写」。转写完成前不要关闭面板，文字会回到输入框，可先改错字。
3. 点「记下」或按 `Ctrl + Enter`（macOS 是 `⌘ + Enter`）。保存后记录按时间倒序出现在下面。
4. 在「搜索记下的文字」里找关键词；或用日期框筛出某一天。点「清除筛选」恢复完整时间线。
5. 记录右上角可「编辑」或「删除」；删除需要再点一次「确认删除」。
6. 顶部可「导出备份」/「导入备份」。

语音第一次使用时需要麦克风权限。权限被拒绝、没有麦克风、转写失败或说满 2 分钟后，面板会说明情况，已输入的文字不会被清空；手动输入始终可用。说满 2 分钟会转写并插入已说出的内容，可以继续补录后一起记下。

## 数据在哪里

- 笔记保存在当前 DSH 桌面应用 origin 的 `localStorage`，键名 `dsh.inspiration-collector.v1`。
- 旧插件的源数据在 `dsh.inspiration-wall.v1`，不会被修改。
- 迁移来源快照在 `dsh.inspiration-collector.legacy-backup.v1`。
- 录音不会出现在以上任何持久化位置，也不会进入下载文件夹或 Git 仓库。
- **注意**：清除 DSH 的应用数据、重置 profile 或卸载相关环境可能让本地记录不可访问。这个版本没有账号、云同步或自动备份；请定期点「导出备份」。导出的 JSON 含真实灵感，请自己妥善保管，不要提交到 Git。
- 导出不包含旧数据快照，也不包含音频；导入只接受带 `app` 和 `notes` 的收集器/旧版灵感标签墙 JSON。

## 兼容性与限制

- 实测环境：Windows、DSH Desktop `0.3.0-rc.5`、官方语音输入已启用。
- 首版是一个**只在 DSH 窗口内可用的全局面板**：没有当前应用之外的系统全局快捷键，也没有独立小窗。普通 DSH 插件的受支持 API 不暴露这类能力。DSH 关闭时不能记录。
- 没有移动端、macOS/Linux 实测、跨设备同步、多用户或托管服务。每个人安装后使用自己的 DSH、自己的语音模型、自己的本地数据；作者不接收也不托管你的内容。
- 没有分类、标签、文件夹、AI 摘要、提醒、自动回顾。只按时间倒序，另加搜索和日期筛选。
- 语音路径依赖 DSH 当前的实验性 `remote.speech` 接口（DSH `0.3.0-rc.5` 上可用）。DSH 升级后如果语音接口改名或移动，打字、时间线、搜索与导出仍不依赖它；语音部分可能需要适配。
- 搜索是正文的字面子串匹配（不区分大小写），不是语义搜索，也不能搜同音字或错别字。
- 这是本地 DSH 插件，不是独立网站，也不提供云端服务。

## 开发与验证

需要 Node.js 20+。没有运行时依赖，也没有构建步骤。

```powershell
node scripts/check.mjs
node scripts/test.mjs
```

- `scripts/check.mjs`：检查清单、导出、双语元数据、图标、客户端模块形态与安全边界。
- `scripts/test.mjs`：在 Node `vm` 里运行纯数据层测试：旧记录迁移（保留时间、备份、幂等、删除后不复活）、新增/编辑/删除、搜索与日期筛选、JSON 导出/导入、WAV 编码格式、本地供应方选择、存储读取失败不覆盖坏数据。
- 语音录音与 DSH 界面需要在真实桌面环境人工验收。仓库的自动测试不假装能代替麦克风权限、界面视觉或真实转写测试。

### 代码结构

- `index.js`：Host 侧空壳；本插件不注册模型工具，不读取会话。
- `client.js`：浏览器侧全部逻辑：数据层（`createStore`）、JSON 导入导出、旧数据迁移、录音与 WAV 编码、官方语音 Remote 调用、React 页面与侧栏图标。
- `cordis.patch.yml`：只插入一个 bundle 行 `inspiration-collector`。
- `locale/*.json`：插件管理页的显示标题和说明；界面内文案在 `client.js` 的 `zh`/`en` 字典里。
- `icon.svg`：原创 SVG 图标，无外部资源。

## 许可与致谢

- 本项目使用 [MIT License](LICENSE)。你可以安装、使用、修改、再分发；请保留版权与许可声明。
- 语音采集的最小 WAV 编码与录音方式参考了 DSH `0.3.0-rc.5` 自带语音输入插件（MIT）的公开实现，并按本插件的“只保留文字、不保存音频”的边界重写；没有在运行时导入其他 Client 包。
- 浏览器内录音基于标准 `MediaRecorder`、Web Audio 与 DSH 已启用的语音服务；本地识别模型是 DSH 自带的 SenseVoice 组件，本项目不打包模型权重。

## 状态

首版已实现，并已安装到当前 DSH Desktop `0.3.0-rc.5` profile 中启用：

- `scripts/check.mjs` 与 `scripts/test.mjs` 通过。
- DSH 的 `main` 与 `sidebar.panellist` 槽位均显示 `inspiration-collector` 活跃。
- 自动迁移已在真实 DSH `localStorage` 中核对：2 条旧记录的 id、正文和时间逐项保留，原键未改，备份哈希相同，无重复。
- 已通过 DSH 官方语音服务在本机 SenseVoice 上实测：准备约 241 MB 模型后，用 9.05 秒的合成中文音频得到正确中文转写。该验证走的是官方 Host 转写接口和同一个 16 kHz 单声道 PCM16 WAV 格式，不是浏览器麦克风链路。
- 用真实 React 在无头 DOM 中跑过主流程烟测：初始渲染、手动保存、搜索与清除、编辑、二次确认删除、焦点归还、语音不可用时的提示。
- **未实测**：真实桌面里的鼠标点击/截图（桌面控制授权超时）、真实麦克风授权与 MediaRecorder 采集、macOS/Linux。以上不能算已验收。

源码与更新：<https://github.com/cxiaoshi433-star/dsh-inspiration-collector>
