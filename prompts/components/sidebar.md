在我的 MOREAI demo 里使用「工具栏」（左侧侧栏 + 导航项）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css` + `tokens/tokens.css`（`--sidebar-width` 210 / `--sidebar-width-collapsed` 64；收起方钮 34；`.nav-sub` 缩进 34）
- 结构源：`partials/toolbar.html`（页面用 `data-partial="toolbar"` + `js/partial-sources.js` + `js/partials.js`；改完跑 `python3 scripts/sync-partial-sources.py`；勿在整页/「整栏」再抄一份侧栏）
- 脚本：`js/sidebar.js`（折叠、分组开合、选中、用户菜单、收起态 hover 浮层）
- Showcase：`library/sidebar.html`
- 集成标本：`demos/conversation-detail/index.html`、`demos/assistant-home/index.html`
- 预览：https://shao12123.github.io/moreai-components/library/sidebar.html
- 对照：`prompts/components/shell.md`（整页外壳）、本文件（工具栏）

## 落点

```
.app
  .sidebar[data-sidebar]
    .sidebar-org（折叠 / 展开钮）
    nav
      .sidebar-nav-primary
        .nav-item | .nav-group[data-nav-group]（消息 / 应用等可展开）
      .sidebar-nav-secondary
        .nav-collapsed-only[data-collapsed-flyout]  ← 仅收起态可见
        .nav-group[data-flyout-source]（对话历史 / 项目）
    .home-upgrade-wrap（可选 Pro 卡；收起隐藏）
    .sidebar-user[data-user-menu] + .user-menu
  .main | .chat-workspace
```

收起态加 `.is-collapsed`，`data-state="collapsed"`。普通项 Tooltip；「对话历史 / 项目列表」用 `.sidebar-flyout`。主区与次区分段间距对齐线上 16px。

## 我要改成

（写清：有哪些导航项、哪一项选中、默认展开或收起、是否含消息/应用/历史/项目分组、用户菜单文案）

## 硬约束

1. 收起宽必须是 64；收起导航方钮 34×34；子项缩进 34。
2. 选中不要改成整条黑底或左边框；浮层悬停用 `--sidebar-accent-active`，不要写死 hex。
3. 个人中心菜单只做静态示意。Web demo 不放「检查更新」。
4. 禁止接真实路由、组织切换 API、账单请求、通知角标数据。
5. 颜色只写 `var(--…)`。
6. `.kit-bar` 不是产品界面。
