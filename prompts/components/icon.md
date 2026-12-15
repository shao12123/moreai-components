在我的 MOREAI demo 里加入「图标」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-icon`
- Showcase：`library/icon.html`
- 清单：`library/icon-list.html`
- 预览：https://shao12123.github.io/moreai-components/library/icon.html

## 落点

按钮、导航、关闭轨等需要单色字形的地方。

## 我要改成

（写清：name 字形类名、尺寸 sm / md / lg、是否需要 label）

## 硬约束

1. 用 `mai-icon`，`name` 用 iconfont 类名（不要带 `icon-` 前缀也行）。
2. 单色图标继承当前文字色，不要写死色值。
3. 颜色只写 `var(--…)`。
