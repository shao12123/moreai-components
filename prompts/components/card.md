在我的 MOREAI demo 里加入「卡片」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-card`（默认 `padded`）
- Showcase：`library/card.html`
- 预览：https://shao12123.github.io/moreai-components/library/card.html

## 落点

放在 `.main` 主区里，作为**有交互或成组内容**的容器。装饰性描边框能不用就不用。

## 我要改成

（写清：卡片标题、正文、内部按钮）

## 硬约束

1. 用 `mai-card`，最多两层；禁止卡片套卡片再套卡片。
2. 一张卡上不要放两个主按钮。
3. 颜色只写 `var(--…)`。
4. 不要在 `mai-card` 上扩市场/灵感专用变体。
