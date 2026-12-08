在我的 MOREAI demo 里加入「导航项」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css`（`.nav-item`、`.is-active`、`.is-disabled`、`.nav-label` / `.nav-group` / `.nav-sub`、收起位 `.nav-collapsed-only`、浮层 `.sidebar-flyout`；示意圆点 `.nav-dot`）
- 脚本：收起态 Tooltip / 历史·项目 hover 浮层走 `js/sidebar.js`（与左侧工具栏共用）
- Showcase：`catalog/foundations.html#nav`
- 整壳预览：`catalog/shell-app.html`（收起侧栏后 hover「对话历史 / 项目列表」）
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#nav

## 落点

只放在应用壳 `.sidebar` 的主导航里。不要拿到主区当 tabs 滥用（市场 tabs 用 `.tabs`）。

```
.app > .sidebar > nav
  .nav-item                     ← 普通项（收起态用 title Tooltip）
  .nav-item.nav-collapsed-only[data-collapsed-flyout]  ← 仅收起可见
  .nav-group[data-nav-group][data-flyout-source]
    .nav-label[data-nav-group-toggle]
    .nav-group-body > .nav-item.nav-sub
```

收起态：文案与 `.nav-group` 隐藏；普通项 Tooltip；「对话历史 / 项目列表」用 `.sidebar-flyout`（`data-collapsed-flyout` ↔ `data-flyout-source`，列表取自对应分组的 `.nav-sub`）。对照线上 `SidebarCollapsedHoverButton`。

## 我要改成

（写清：有哪些导航项、哪一项选中、是否含历史/项目分组）

## 硬约束

1. 选中态不要改成整条黑底或左边框。
2. 库里的圆点只是示意；落地图标跟现网 / iconfont，但 class 仍用 `.nav-item`。
3. 颜色只写 `var(--…)`。
4. 收起态历史/项目必须用库内 `.sidebar-flyout`，不要自造二级抽屉或绝对定位列表。
5. 折叠宽与侧栏脚本规则见 `prompts/components/sidebar.md`。
