在我的 MOREAI demo 里使用 **工具栏**（`mai-toolbar`，左侧侧栏）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`<mai-toolbar state="expanded|collapsed"></mai-toolbar>`
- 样式：`css/shell.css` + `tokens/tokens.css` + `packages/components/dist/ui.css`
- DOM 真源：`partials/toolbar.html`（同步到 `js/partial-sources.js`；改 partial 后跑 `python3 scripts/sync-partial-sources.py`）
- 脚本：`js/partial-sources.js` → `packages/components/dist/mai.iife.js`（含 `js/sidebar.js`）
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

## 我要改成

（写清：展开或收起、选中项、是否含历史/项目分组等）

## 硬约束

1. 收起宽 64；收起方钮 34×34；子项缩进 34。
2. 颜色只写 `var(--…)`；禁止接真实路由/API。
3. `.kit-bar` 不是产品界面。