在我的 MOREAI demo 里加入「工作台分栏」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-chat-stage`
- Showcase：`library/chat-stage.html`
- 预览：https://shao12123.github.io/moreai-components/library/chat-stage.html

## 落点

挂在应用壳 **主区槽位**（`.main` 内），不是外壳第三栏。外层常有窄侧栏 + `mai-chat-stage` 填满剩余宽度。

## 我要改成

（写清：顶栏标题、产物列 tab 标题、主列与产物列里要放什么）

## 硬约束

1. 用 `mai-chat-stage`；默认子节点进对话列，产物列内容用 `slot="panel"`。
2. 开合只用线上同款 icon（`.chat-open-panel`、产物列 X / 收起），禁止用文字「打开」「关闭」或 `.btn` 冒充。
3. 颜色只写 `var(--…)`；拖缝与列宽逻辑由组件内 `MoreAIChatStage` 处理，不要重复抄 `chat-stage.js`。
4. 需要受控开合时监听可取消的 `open-change`，`preventDefault()` 后自行写 `open`。
5. 不要把产物列画成与侧栏同级的外壳第三栏。