在我的 MOREAI demo 里使用「应用壳」作为页面最外层。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/shell.css` + `tokens/tokens.css`
- 结构参考：`catalog/shell-app.html` 或 `templates/blank-product-page/index.html`
- Showcase：`library/shell.html`
- 预览：https://shao12123.github.io/moreai-components/library/shell.html

## 落点

整页最外层必须是**两栏**：

```
.app
  .sidebar    ← 导航、用户区（底色固定：sidebar-canvas + sidebar-gradient）
  主区二选一：
    .main              ← 助理首页 / 普通产品页（落地底，顶满）
    .chat-workspace    ← 对话内页（Workbench 画布 + 8px + .chat-pane-card）
```

侧栏展开 210 / 收起 64（token `--sidebar-width-collapsed`）。折叠钮、个人中心菜单、收起态历史/项目 hover 浮层见 `prompts/components/sidebar.md`。新内容只进主区。

对话内页若要「对话列 + 产物列」，在主区槽位里嵌工作台分栏（见 `prompts/components/chat-stage.md`），**不要**把产物列做成与侧栏同级的外壳第三栏。

### 主区画布双态

- **助理 chat 首页**：`.main` > `.home`，白底 + 落地径向洗光；无浮层缝、无 pane card。
- **对话内页**：`.chat-workspace` 使用与侧栏同款 `--sidebar-gradient`，`padding: 8px`，内嵌白底 `rounded-[24px]` 的 `.chat-pane-card`（可再开右侧舞台卡，属工作台分栏）。

侧栏组件不随页面换色；按页面类型换主区画布。`catalog/shell-app.html` 可切换两种示意。

## 我要改成

（写清：侧栏有哪些项、主区放什么、用落地底还是 Workbench 浮层）

## 硬约束

1. 禁止去掉左侧导航自己做顶栏。
2. 禁止在外壳上再切「对话列 + 产物列」（那是主区内的工作台分栏，不是壳）。
3. 禁止混用两种主区画布（首页不要套 Workbench 缝；对话内页不要用首页洗光顶满）。
4. `.kit-bar` 不是产品界面。
5. 颜色只写 `var(--…)`。

React 动态页面使用 toolbarContent / mainContent 稳定节点及 portal，避免与声明式 children 混用。contained=true 要求父容器明确高度并将滚动保留在主区。预览只做最小布局与节点保留演示，不再嵌入业务整页。响应式沿用工具栏的 560/1024px 断点，平台窗口控件由宿主通过工具栏 headerContent 提供。
