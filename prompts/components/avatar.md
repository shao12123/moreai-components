在我的 MOREAI demo 里加入「头像」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-avatar`（`kind` face|user|static；face 的 `state`；可选 `label`、`orb-src`）
- 样式 / 运行时：随 `@moreai-carry/ui`（`ai-face.css` + 内置 `js/ai-face.js`）
- 形象资源：`assets/moreai-orb.png`（定稿 chatdemo「AI形象优化」）
- Showcase：`library/avatar.html`
- 预览：https://shao12123.github.io/moreai-components/library/avatar.html
- 定稿对照：https://shao12123.github.io/chatdemo/AI%E5%BD%A2%E8%B1%A1%E4%BC%98%E5%8C%96.html

## 落点

- **AI 输出**：每条回复上方必须是动态脸 + 文案「MoreAI」。推荐 `<mai-avatar label="MoreAI" state="…">`。
- **用户**：`<mai-avatar kind="user">我</mai-avatar>`。

## 我要改成

（写清：用在对话还是侧栏；默认态；用户字标是什么）

## 硬约束

1. 对话里禁止用字标或静态 `kind="static"` 代替 MoreAI 动态形象。
2. 不要漏掉名称「MoreAI」（`label` 或旁路文案）。
3. 不要私造头像尺寸或另造一套 blob；不要搬 scheme 1/3 / 浮层 drag。
