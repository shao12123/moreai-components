在我的 MOREAI demo 里加入「Chip」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-chips` + `mai-chip`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/chip.html

## 落点

分类 / 筛选横滑 Chip，复用灵感社区的玻璃胶囊样式。

## 我要改成

（写清：选项列表、默认选中、单选切换逻辑）

## 硬约束

1. 用 `mai-chips` / `mai-chip`。
2. 颜色只写 `var(--…)`。
3. 不要做可关闭 Chip 或多选状态机公共 API。

## 选中事件

监听单个 `mai-chip` 或行容器的 `select`，直接读取 `event.detail.value` 和 `event.detail.label`，无需从内部按钮查找 Chip。`event.target` 为触发项；页面按业务需要写回 `selected`。禁用项不派发，重复激活仍派发，JS 属性更新不派发。键盘 Enter / Space 与点击使用同一入口，原生 click 保留以兼容既有接入。

TypeScript 可从组件入口导入 `ChipSelectDetail`。不要为同一次业务操作同时处理 select 与 click。
