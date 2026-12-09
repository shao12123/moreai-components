用 MOREAI 组件库的「对话内页」成品页做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 页面目录：`demos/conversation-detail/`（`index.html`、`page.css`、`assets/`）
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/conversation.css`、`css/thinking.css`、`css/file-card.css`、`css/ai-face.css`、`css/chat-stage.css`；脚本 `js/thinking.js`、`js/file-card.js`、`js/ai-face.js`、`js/chat-stage.js`、`js/composer-plus.js`
- 预览：https://shao12123.github.io/moreai-components/demos/conversation-detail/
- 线上对照：moreaita `/dashboard/chat?id=session_37c17dc33f534148`（ToolHub：环境 `moreaita`，App `moreai-electron`，branch `test-moreai`，镜像 `33370-12041854`；Jenkins SHA `network_failure`，降级只读 tip `4ead32c1`）

若本地已有该仓库，直接读上述路径；否则先 clone 再读。

## 我要改成

（在这里写会话标题、用户话、思考步骤、回复正文、文件卡、输入框占位）

## 硬约束

1. 只改标题、文案、场景数据和本页 `page.css` / `assets`；不要改 `tokens/` 与共享 `css/` 的语义色。
2. 颜色、阴影、圆角只写 `var(--…)`，禁止写死色值（侧栏 Upgrade 卡除外）。
3. 保持应用壳 `.app` > `.sidebar[data-sidebar]` + `.chat-workspace` / `.main.chat-main.chat-pane-card`；侧栏 210↔64 与个人中心菜单走 `js/sidebar.js`。**对话内页默认侧栏收起 64**（对齐线上 `/dashboard/chat` 的 `collapseSidebarHandle`）；打开右侧 demo 展示**不再**额外收侧栏。主区画布用对话内页 Workbench（与侧栏同款 `--sidebar-gradient`、`padding: 8px`、白底 `rounded-[24px]` 浮层）；不要用助理首页落地洗光顶满。双态规则见 `prompts/components/shell.md` / `sidebar.md`。主对话列 + 60px `.chat-head`（舞台收起时右侧 `Open side panel`）+ `.conversation`；输入条钉底。右侧 demo 展示（`.chat-stage` / `.chat-stage-panel`）按需打开：默认会话:右栏 ≈ 15:32（边界锁会话 340/480、右栏 ≥340、缝 8px）；中间 `.chat-stage-handle` 可左右拖改宽；不做标注/fullscreen/多 tab。
4. AI 输出必须用动态 `.ai-face` +「MoreAI」（`css/ai-face.css` + `js/ai-face.js`）；思考挂共用 Thinking（`css/thinking.css` + `js/thinking.js`），默认可收起。
5. 助手底栏英文：`Copy` / `Regenerate` / `Helpful` / `Not helpful` / `Share` + 时间；图标约 14px、热区 22px；用户气泡下方时间与操作整行悬停显现。
6. PPT 产物卡挂共用 File card（`css/file-card.css` + `js/file-card.js`）：宽 300px、`wendang-PPT`、选中与右侧舞台同步、副文案 `10 pages`、悬停下载；常显 `Used … credits`。消息区底部 `.chat-bottom-fade`；`Scroll to latest`。chat chrome 英文。场景数据可留本页；不要再抄一份文件卡/思考样式。成品页不要加 `.kit-bar`。
