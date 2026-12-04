在我的 MOREAI demo 里加入「对话框」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`dialog.dialog`、`.dialog-card`、`.dialog-head`、`.dialog-actions`）
- Showcase：`catalog/foundations.html#dialog`
- 交互参考：`js/kit.js` 的 `data-open-dialog` / `data-close-dialog`
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#dialog

## 落点

由页面上的按钮打开；对话框挂在 `body` 下（或页面根），不要塞进侧栏或消息气泡里。页脚：取消用线框，确认用主按钮。

## 我要改成

（写清：标题、字段、确认/取消文案、从哪个按钮打开）

## 硬约束

1. 必须用原生 `<dialog class="dialog">`，不要用普通浮层 div 假装对话框。
2. 遮罩用 dialog 自带 backdrop，不要自己写死遮罩色。
3. 一张对话框里只有一个主按钮。
4. 颜色只写 `var(--…)`。
