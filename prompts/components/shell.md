在我的 MOREAI demo 里使用「应用壳」作为页面最外层。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css` + `tokens/tokens.css`
- 结构参考：`catalog/shell-app.html` 或 `templates/blank-product-page/index.html`
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-app.html

## 落点

整页最外层必须是：

```
.app
  .sidebar    ← 导航、用户区
  .main       ← 唯一主区，占满侧栏以外宽度
```

侧栏展开 210 / 收起 50（token）。新内容只进 `.main`，不要再切私造分栏替代壳。

## 我要改成

（写清：侧栏有哪些项、主区放什么）

## 硬约束

1. 禁止去掉左侧导航自己做顶栏。
2. 禁止在外壳上再切「对话列 + 产物列」以外的乱分栏（除非成品页已有既定主区）。
3. `.kit-bar` 不是产品界面。
4. 颜色只写 `var(--…)`。
