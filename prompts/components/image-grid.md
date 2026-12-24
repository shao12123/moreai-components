在我的 MOREAI demo 里加入「图片宫格」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-image-grid`
- Showcase：`library/thinking.html`（对话标本）与 `library/image-grid.html`
- 预览：https://shao12123.github.io/moreai-components/library/thinking.html

## 落点

对话回复下方的多图排列。宫格宽度跟对话列 / 输入框同一套响应规则。不要拿它替换 `mai-thinking` 步骤里的 86px 缩略图。

## 我要改成

（写清：几张图、是否默认收起、图的 src / alt）

## 硬约束

1. 用 `mai-image-grid`，通过 JS property 给 `images` 传正常对象数组（如 `el.images = [{ src, alt }]`），不要写 JSON 字符串。不要在 demo 的 `page.css` / 页内脚本再画一套宫格。
2. 一行最多 4 张；不足 4 张时单张尺寸与四列时相同。超过 4 张默认收起，第 4 张显示 `+N`，点开后按 thinking 缩略图的高度动效向下展开。
3. 展开后的收起钮复用 thinking 缩略图开合：文案在前、图标在后。不要用 `.btn` 文案冒充。
4. 描边用 `--component-border`，颜色只写 `var(--…)`。
5. 页面上若同时有头像、输入框，继续用已有 `mai-avatar` / `mai-composer`，不要重写。
6. 会话侧要打开现有图片查看器时监听 `image-click`：`detail` 为 `{ index, item }`，`index` 始终按完整 `images` 数组计，`item` 为规范化后的 `{ src, alt?, name? }`。第 4 张上的 `+N` 只负责展开，不会派发单图点击；收起后隐藏的图片不可聚焦，也不触发。
