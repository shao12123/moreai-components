在我的 MOREAI demo 里加入「导航项」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css`（`.nav-item`、`.is-active`、`.is-disabled`；示意圆点 `.nav-dot`）
- Showcase：`catalog/foundations.html#nav`
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#nav

## 落点

只放在应用壳 `.sidebar` 的主导航里。不要拿到主区当 tabs 滥用（市场 tabs 用 `.tabs`）。

```
.app > .sidebar > nav > .nav-item
```

## 我要改成

（写清：有哪些导航项、哪一项选中）

## 硬约束

1. 选中态不要改成整条黑底或左边框。
2. 库里的圆点只是示意；落地图标跟现网 / iconfont，但 class 仍用 `.nav-item`。
3. 颜色只写 `var(--…)`。
