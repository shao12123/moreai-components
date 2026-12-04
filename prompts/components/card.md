在我的 MOREAI demo 里加入「卡片」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`.card`、`.card-pad`）
- Showcase：`catalog/foundations.html#card`
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#card

## 落点

放在 `.main` 主区里，作为**有交互或成组内容**的容器。装饰性描边框能不用就不用。

## 我要改成

（写清：卡片标题、正文、内部按钮）

## 硬约束

1. 最多两层卡片；禁止卡片套卡片再套卡片。
2. 一张卡上不要放两个主按钮。
3. 颜色只写 `var(--…)`。
