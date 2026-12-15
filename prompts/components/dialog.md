在我的 MOREAI demo 里加入「对话框」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-dialog`（`heading` / `description` / `size` / `no-close` / `open` / `cancel-label` / `confirm-label` / `danger`；子节点正文；`slot="actions"` 自定义页脚）
- 样式：随 `@moreai-carry/ui` 的 `ui.css`；静态过渡仍可用 `css/base.css` 的 `.dialog`
- Showcase：`library/dialog.html`
- 预览：https://shao12123.github.io/moreai-components/library/dialog.html
- 线上映射：壳 ↔ DialogContent；说明 ↔ DialogDescription；`no-close` ↔ showCloseButton=false；危险 ↔ 页脚 destructive

## 落点

由页面上的按钮 `dialog.show()`（或写 `open`）打开；对话框挂在 `body` 下（或页面根），不要塞进侧栏或消息气泡里。页脚：取消线框、确认主按钮；危险操作用 `danger`。

## 我要改成

（写清：标题、是否说明文案、是否关闭钮、确认/取消文案、宽度档、谁打开它）

## 硬约束

1. 必须用 `mai-dialog`（内部原生 `<dialog>`），不要用普通浮层 div 假装对话框。
2. 遮罩色跟库走，不要自写 rgba。
3. 一张对话框里只有一个主按钮；危险用 `danger`，不要做红色主题壳。
4. 不要加 TDesign 主题图标 / 分割线 / 全屏。
5. 颜色只写 `var(--…)`。
