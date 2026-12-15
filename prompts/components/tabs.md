在我的 MOREAI demo 里加入「顶栏 Tab」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-tabs` + `mai-tab`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/tabs.html

## 落点

灵感 / 市场**浏览顶栏**、专家类型 `appearance="line"`、排序 / Pricing 月年 `appearance="segmented"`。不要另开 segmented 标签或下划线大 Tab。

## 我要改成

（写清：各 Tab 的 value / 文案 / dense / appearance / 默认选中）

## 硬约束

1. 用 `mai-tabs` / `mai-tab`，不要再手写一套 Tab CSS。
2. 颜色只写 `var(--…)`。
3. 不要加下划线指示条、数量徽标、竖排；图标用 `mai-icon`。
