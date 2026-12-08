在我的 MOREAI demo 里使用「左侧工具栏 / 侧栏」组件（折叠 + 个人中心菜单）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css` + `tokens/tokens.css`（`--sidebar-width` 210 / `--sidebar-width-collapsed` 64）
- 脚本：`js/sidebar.js`（折叠、分组开合、选中、用户菜单、收起态 hover 浮层）
- 结构参考：`catalog/shell-app.html`、`demos/conversation-detail/index.html`、`demos/assistant-home/index.html`
- Prompt 对照：`prompts/components/shell.md`（整页外壳）、本文件（侧栏交互态）

## 落点

```
.app
  .sidebar[data-sidebar]
    .sidebar-org（折叠 / 展开钮）
    nav（.nav-item / .nav-label / .nav-group[data-flyout-source]）
      .nav-collapsed-only[data-collapsed-flyout]  ← 仅收起态可见
    .home-upgrade-wrap（可选 Pro 卡）
    .sidebar-user[data-user-menu] + .user-menu
  .main | .chat-workspace   ← 主区画布按页面类型二选一，见下
```

收起态加 `.is-collapsed`，`data-state="collapsed"`。文案与分组列表隐藏；保留图标导航、历史/项目图标位、底部头像；组织区悬停出展开钮。

收起态 hover（对照线上）：普通 `.nav-item` 用 `title` Tooltip；「对话历史 / 项目列表」用 `.sidebar-flyout` Popover（`data-collapsed-flyout` ↔ `data-flyout-source`，列表取自对应 `.nav-group` 的 `.nav-sub`）。

## 主区画布（侧栏右侧，按页面类型）

侧栏本身颜色固定：`--sidebar-canvas` + `--sidebar-gradient`（`css/shell.css`）。**不要**为首页/对话内页改侧栏底色；变的是右侧主区。

| 页面 | 主区落点 | 背景 | 与侧栏关系 |
|---|---|---|---|
| 助理 chat 首页 | `.main` > `.home` | 白底 + 落地径向洗光（本页 `page.css` `.home::before`） | 主区顶满，**无** 8px Workbench 缝；不套白圆角浮层卡 |
| 对话内页 | `.chat-workspace` | 与侧栏同款 `--sidebar-gradient`；`padding: 8px`；内嵌 `.chat-pane-card` | 白卡片浮在画布上，侧栏与卡片间约 8px 缝 |

对照线上：landing 透明壳；ConversationDetail 用 `WorkbenchShell` + `WorkbenchPaneCard`。预览切换见 `catalog/shell-app.html`。

## 我要改成

（写清：导航项、默认展开或收起、用户菜单文案是否 Tourists / 体验版）

## 硬约束

1. 收起宽必须是 64（不要再用 50）。
2. 个人中心菜单只做静态示意：默认人形头像、套餐/积分、升级套餐、购买积分、系统设置、AI 日志、语言子菜单、外观子菜单（浅色 / 深色 / 跟随系统）、退出。Web demo 不放「检查更新」（线上仅 Electron）。
3. 禁止接真实路由、组织切换 API、账单请求、通知角标数据。
4. 颜色只写 `var(--…)`；Pro 卡与升级 CTA 用已登记的 `--sidebar-upgrade-*` / `--sidebar-plan-cta`。
5. 禁止把首页落地洗光套到对话内页，或把对话内页 Workbench 浮层缝套到助理首页。
6. `.kit-bar` 不是产品界面。
