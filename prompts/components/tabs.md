在我的 MOREAI demo 里加入「顶栏 Tab」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-tabs` + `mai-tab`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/tabs.html

## 落点

灵感社区、市场和专家类型使用默认文字顶栏。未选中为 400 字重和 60% 主文字色，选中为 500 字重。二级分类与排序用 `appearance="segmented"`，36px 玻璃底、28px 选中项、4px 间距。不要另开 segmented 标签或下划线大 Tab。

## 我要改成

（写清：各 Tab 的 value / 文案 / dense / appearance / 默认选中）

## 硬约束

1. 用 `mai-tabs` / `mai-tab`，不要再手写一套 Tab CSS。
2. 颜色只写 `var(--…)`。
3. 不要加下划线指示条、数量徽标、竖排；图标用 `mai-icon`。
4. 受控选中：给 `mai-tabs` 传 `value`，点击后在可取消的 `change`（`detail.value`）里把接受的 `value` 写回；业务状态变化时直接写 `tabs.value` 即可驱动选中项。
