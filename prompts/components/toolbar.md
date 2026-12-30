在我的 MOREAI demo 里使用 **工具栏**（`mai-toolbar`，左侧侧栏）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`<mai-toolbar state="expanded|collapsed"></mai-toolbar>`
- 样式：`tokens/tokens.css` + `packages/components/dist/ui.css`
- DOM 真源：`partials/toolbar.html`（同步到 `js/partial-sources.js`；改 partial 后跑 `python3 scripts/sync-partial-sources.py`）
- 脚本：`packages/components/dist/mai.iife.js`（结构、图标、插图和 `js/sidebar.js` 均随包提供）
- Showcase：`library/sidebar.html`
- 外壳：`prompts/components/app-shell.md`（`mai-app-shell`）
- 预览：https://shao12123.github.io/moreai-components/library/sidebar.html

## 落点

```
mai-app-shell
  mai-toolbar[state]
  .main | .chat-workspace
```

侧栏树仍是 `.sidebar[data-sidebar]`，勿在整页再抄一份。

颜色与助手首页共用 `tokens/tokens.css` 的 `--toolbar-*` 变量。背景为 `--toolbar-canvas`，默认文字为 `--toolbar-nav`，分组为 `--toolbar-muted`，悬停和选中使用 `--toolbar-active` 与 `--toolbar-ink`。独立导航示例的容器添加 `data-toolbar-sample`。

展开宽 210px，收起宽 64px。一级菜单行高 34px、间距 4px，二级菜单左缩进 34px、间距 2px。任务、消息通知、应用与资源分组展开。项目列表和最近对话之间留 8px。日历位于底部账户旁。

## 我要改成

（写清：展开或收起、选中项、是否含历史/项目分组等）

## 硬约束

1. 收起宽 64；收起方钮 34×34；子项缩进 34。
2. 颜色只写 `var(--…)`；禁止接真实路由/API。
3. `.kit-bar` 不是产品界面。
预览包含独立窄屏示例：375 / 600 / 1024px 真实视口切换，支持拖动调整宽度。在 560–1023px 时左侧导航默认收起为 64px，可手动展开。小于 560px 时使用 56px 顶栏，菜单和头像分别打开导航和个人面板，支持中英与明暗切换。
