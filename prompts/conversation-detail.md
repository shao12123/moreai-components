用 MOREAI 组件库的「对话内页」成品页做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 页面目录：`demos/conversation-detail/`（`index.html`、`page.css`、`assets/`）
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/conversation.css`
- 预览：https://shao12123.github.io/moreai-components/demos/conversation-detail/
- 线上对照：moreaita `/dashboard/chat?id=session_37c17dc33f534148`（ToolHub：环境 `moreaita`，App `moreai-electron`，branch `test-moreai`，镜像 `33370-12041854`；Jenkins SHA `network_failure`，降级只读 tip `4ead32c1`）

若本地已有该仓库，直接读上述路径；否则先 clone 再读。

## 我要改成

（在这里写会话标题、用户话、思考步骤、回复正文、文件卡、输入框占位）

## 硬约束

1. 只改标题、文案、场景数据和本页 `page.css` / `assets`；不要改 `tokens/` 与共享 `css/` 的语义色。
2. 颜色、阴影、圆角只写 `var(--…)`，禁止写死色值（侧栏 Upgrade 卡除外）。
3. 保持应用壳 `.app` > `.sidebar[data-sidebar]` + `.chat-workspace` / `.main.chat-main.chat-pane-card`；侧栏 210↔64 与个人中心菜单走 `js/sidebar.js`。**对话内页默认侧栏收起 64**（对齐线上 `/dashboard/chat` 的 `collapseSidebarHandle`）；打开右侧 demo 展示**不再**额外收侧栏。主区画布用对话内页 Workbench（与侧栏同款 `--sidebar-gradient`、`padding: 8px`、白底 `rounded-[24px]` 浮层）；不要用助理首页落地洗光顶满。双态规则见 `prompts/components/shell.md` / `sidebar.md`。主对话列 + 60px `.chat-head`（舞台收起时右侧 `Open side panel`）+ `.conversation`；输入条钉底。右侧 demo 展示（`.chat-stage` / `.chat-stage-panel`）按需打开：默认会话:右栏 ≈ 15:32（边界锁会话 340/480、右栏 ≥340、缝 8px）；中间 `.chat-stage-handle` 可左右拖改宽；不做标注/fullscreen/多 tab。
4. AI 输出必须用 `.avatar` +「MoreAI」（头像用 `assets/moreai-face.png` 气泡角色，与 AI形象优化一致）；思考只用 `.think.paper-think` / `.exec.paper-exec`，默认收起、点击展开。
5. 助手底栏英文：`Copy` / `Regenerate` / `Helpful` / `Not helpful` / `Share` + 时间（如 `Dec 2, 16:42`）；图标约 14px、点击热区 22px；图标来自 iconfont 5245901（`fuzhi`/`shuaxin`/`fenxiang`/`bianji`）；赞踩用 Figma `35:2386` 线性 SVG（`#icon-zan` / `#icon-cai`）；用户气泡下方时间与操作整行悬停显现。
6. PPT 产物卡对照 `FileArtifactCardShell`：宽 300px、`wendang-PPT` 珊瑚图标、选中蓝描边与右侧舞台同步、副文案 `10 pages`、悬停右侧下载；常显 `Used … credits`。消息区底部 `.chat-bottom-fade`；离开底部显示 `Scroll to latest`。chat chrome 英文（含 composer placeholder / 加号菜单）。均为本会话 demo 私有，不要升成库组件；成品页不要加 `.kit-bar`。
