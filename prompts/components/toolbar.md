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
2. 颜色只写 `var(--…)`；组件不直接调用真实路由/API，由宿主通过事件接入。
3. `.kit-bar` 不是产品界面。
预览包含独立窄屏示例：375 / 600 / 1024px 真实视口切换，支持拖动调整宽度。在 560–1023px 时左侧导航默认收起为 64px，可手动展开。小于 560px 时使用 56px 顶栏，菜单和头像分别打开导航和个人面板，支持中英与明暗切换。


## 前端接入

直接提供 `data: ToolbarData`；数据尚未加载时允许不提供 data。无模式参数，组件永远不携带演示数据。组件预览只提供最小数据与参数切换，操作仅记录事件；业务缓存、弹窗和保存流程仅在整页 demo 中实现。

- 业务数据：organization、navigation、projects、recent、user、promotion、calendar。所有名称由前端翻译；loading、total、hasMore 和可用动作由前端提供。
- 状态：activeId 为前端控制的选中 ID；state 为展开/收起；expandedGroups 为分组展开列表，可省略以使用组件本地状态。用新对象/数组更新 data，不修改已传入对象。
- navigate detail：id、section、可选 href/projectId。组件不会自行路由跳转或改 activeId。
- action detail：action、section、可选 id/value/projectId、anchor。组织切换、创建项目、分页、账户动作及自定义操作统一由前端处理；anchor 可定位弹层。
- state-change / group-change：只报告用户操作和响应式变化，属性回写不重复派发。navigate/action 的 preventDefault 仅阻止默认关闭面板。
- footerContent：稳定 HTMLElement，可挂载 React portal 的签到/账单内容。数据与语言更新不重建此节点；closePanels() 可在路由完成后调用。

保持现有 DOM class、Token 和响应式行为。预览页按导航与分组、列表与菜单、账户菜单、静态底部扩展、加载空态、响应式布局拆分最小示例。禁止在组件预览中展示项目详情、分享、用量、签到等非内置流程；完整业务演示放在整页 demo。

项目列表、最近会话、用户菜单常驻，省略数据不隐藏入口。项目与会话内置行内重命名与删除确认，默认 actions 为 ['rename', 'delete']；数组顺序即菜单顺序，可穿插自定义对象。确认后发出 rename/delete，请求由宿主保存并回写，组件不修改原数据。最小预览可演示内置确认、菜单排序和事件，不模拟持久化。

重命名交互对齐前端行内编辑：重命名入口只在条目操作菜单中；项目、项目内会话和最近会话均直接在原条目显示输入框，聚焦全选，Enter/失焦提交、Escape 取消，空白或未改变值退出且不发事件。不要再用重命名弹窗。项目右侧只展示宿主传入的快捷操作与更多菜单，不额外插入重命名按钮。

预览基础数据开启日历入口，桌面位于头像右侧；点击只展示 action 事件。页面顶部提供定位日历示例的链接，不加入日历业务页面。

通用能力：badge 为正数时显示，超过 99 显示 99+；分组收起或侧栏收起显示父级角标。activeId=calendar 控制日历选中。项目 quickActions、集合 headerActions 仅提供图标和 action 事件。集合 previewCount 限制已加载列表，expanded 可受控，stickyHeader 吸顶；collection-change 可取消，远程分页不自动请求。headerContent 是稳定顶部扩展节点。响应式统一使用组件库 560/1024px 断点。

吸顶标题应覆盖滚动视口的完整宽度，并抵消滚动区顶部留白，禁止会话文字从标题上方或两侧透出；移动端导航面板与深色主题同样适用。

工具栏组件预览页的标题、说明、用法、规格、参数事件文档、预览控制和状态说明固定中文。顶部语言按钮标注“演示”，仅切换 iframe 内组件及示例数据；切到英文或刷新后也不翻译外层阅读内容。演示语言单独记忆，不改其他预览页的阅读语言偏好。
