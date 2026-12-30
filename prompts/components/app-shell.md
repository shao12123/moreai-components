在我的 MOREAI demo 里使用 **应用壳**（`mai-app-shell`）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`<mai-app-shell>` 包裹 `mai-toolbar` + 主区
- 样式：`tokens/tokens.css` + `packages/components/dist/ui.css`
- 脚本：`packages/components/dist/mai.iife.js`
- Showcase：`library/shell.html`
- 工具栏：`prompts/components/toolbar.md`
- 对话分栏（主区内）：`prompts/components/chat-stage.md`

## 落点

```
mai-app-shell
  mai-toolbar[state]
  .main              ← 助理首页落地洗光
  .chat-workspace    ← 对话内页 Workbench 8px 浮层
```

禁止在外壳上再切对话列与产物列（第三栏）。

## 我要改成

（写清：主区类型、侧栏默认展开/收起）

## 硬约束

1. 禁止去掉侧栏改顶栏。
2. 首页 `.main` 与对话 `.chat-workspace` 不要混在同一页。
3. 颜色只写 `var(--…)`。

## 助手首页接入

`demos/assistant-home/index.html` 使用 `mai-app-shell` 包含 `mai-toolbar` 和原有主区。先加载统一组件包，再初始化首页动效；无需额外的工具栏样式、片段脚本或图片资源。主区保留首页与对话态布局。

预览包含独立窄屏示例：375 / 600 / 1024px 真实视口切换，支持拖动调整宽度。在 560–1023px 时左侧导航默认收起为 64px，可手动展开。小于 560px 时使用 56px 顶栏，菜单和头像分别打开导航和个人面板，支持中英与明暗切换。

应用壳响应式示例直接加载 `demos/inspire/index.html`，与整页共用导航断点和两级筛选。窄屏下一级工作类型和二级分类分行显示，二级分类可横向滑动并吸顶。
