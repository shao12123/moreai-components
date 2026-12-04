在我的 MOREAI demo 里加入「按钮」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`.btn`、`.btn-primary` / `.btn-secondary` / `.btn-outline` / `.btn-ghost` / `.btn-danger`、`.btn-sm`、加载用 `aria-busy` + `.spinner`）
- Showcase：`catalog/foundations.html#button`
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#button

## 落点

可放在主区卡片操作、对话框页脚、设置行右侧、消息操作栏等**已有结构内部**。不要为了放按钮再包一层无意义的卡片。

## 我要改成

（写清：几个按钮、主/次分别是什么文案、放在页面哪一块）

## 硬约束

1. 一张卡 / 一个操作区最多一个主按钮（`.btn-primary`）。
2. 危险操作用 `.btn-danger`，不要用品牌色冒充危险。
3. 不要自造圆角、高度或写死色值；只用 `var(--…)`。
4. 缺变体先停，按 `GOVERNANCE.md` / `docs/SCOPE.md`，不要私造新按钮样式。
