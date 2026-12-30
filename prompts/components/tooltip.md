在我的 MOREAI demo 里加入「Tooltip」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-tooltip`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/tooltip.html

## 落点

气泡提示：包装任意触发元素，悬停延迟 / 聚焦立即打开，可放纯文本或多行富内容；浅深色自动切换，default 和 chat 共用无箭头外观，chat 提高浮层层级。

## 我要改成

（写清：触发元素、提示文案或富内容、方向 side / 对齐 align / 间距 offset、延迟 delay / 关闭延迟 close-delay、default 或 chat 外观、是否需要受控 open 与 open-change、是否禁用）

## 硬约束

1. 直接写 `<mai-tooltip content="…">触发元素</mai-tooltip>` 或用 `slot="content"`，不要再抄一份 tooltip CSS / JS。
2. 颜色只写 `var(--…)`，不写裸色值；浮层由组件挂到 body，fixed 定位并自动 flip / clamp。
3. 关闭时浮层 hidden 且不抢焦点；触发元素带 `data-tooltip-suppress-focus` 时，代码回焦不弹出。
