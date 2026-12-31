# 第一期范围

组件库服务一件事：同学不找设计，也能搭出和 MOREAI 桌面端同一套视觉的 demo，再交给开发实现。第一期不替换 Electron 里的生产组件，也不接真实接口。

颜色以 `tokens/tokens.css` 为准：主色和中性色共用 `--color-gray-*`，`--color-brand-*` 挂到这套灰阶。此前品牌蓝保留为 `--color-blue-*` / `--color-blue-dark-*`，关键链接浅色取蓝 1、深色取深色蓝 1。组件目录、组件预览与规格表都直接使用当前色彩规范。整页画廊与成品页也使用同一份规范。字阶以 Figma「Typography · Inter / 平方简」为准（与 Electron `text-styles.css` 冲突时跟 Figma）。对话结构以 `chatdemo` 已定稿的思考过程、错误卡、输入框为准，不另画一套。

## 第一期做这些

每个组件只保留下面的状态。禁止列里的做法不要出现在 demo 里。

### Token

- 颜色现网：`src/styles/tokens/colors-base.light.css`、`colors-base.dark.css`、`colors-semantic.css`、`colors-component.css`
- 字阶设计：Figma `yqXDOTr2jDco9DVso8EVXs` node `14786:418`（Inter + 平方简；中文同档 -2px）
- 投影设计：Figma 同文件 node `5002:476` → `--shadow-1` / `--shadow-2` / `--shadow-3`（@td-shadow-1/2/3）
- 应用壳：侧栏展开 210 / 收起 64 + 一块主区（占满剩余宽）；对话内页主区内的产物列属工作台分栏，不算壳第三栏
- 组件库统一读取 `tokens/tokens.css`。整页不再加载旧配色覆盖文件。
- 状态：浅色、深色（`html.dark` 与 `html.theme-dark` 同一套值）
- 禁止：页面、组件、demo 里写死色值或投影；禁止飞书灰和品牌色字面量；字阶不要回退成 Electron 的 76 行高或 HarmonyOS 优先

### 按钮 Button

- 现网：`src/components/button.tsx`、`src/components/button-variants.ts`
- 库：`.btn` / `mai-button`：primary / secondary / outline / ghost / danger / brand-outline / danger-outline / link / danger-ghost；尺寸 sm / md / lg / icon（`.btn-sm` / `.btn-lg` / `.btn-icon`）；`round` + `size="icon"` 为正圆描边 icon（36 / 槽内 12.6，灵感预览侧栏）
- 映射：库 `primary`↔线上 `default`，`danger`↔`destructive`，`danger-outline`↔`destructive-outline`，`danger-ghost`↔`destructive-ghost`
- 状态：默认、悬停、按下、禁用、加载（左侧 spinner + 文案，`aria-busy`）；正圆 icon 另有选中色由页面补
- 禁止：一张卡上放两个主按钮；自造圆角或高度；危险操作用品牌色；擅自加胶囊 pill 文案钮

### 输入 Input / 文本域 Textarea

- 现网：`src/components/input.tsx`、`src/components/textarea.tsx`（本地对照 SHA 前缀 c356b3cd，部署可能不完全一致）
- 库：`mai-input`、`mai-textarea`（可选 `label` 在组件内渲染标签；展示页 [library/input.html](../library/input.html)）；静态 `.field` / `.textarea` 仍可供旧页过渡，新产品页优先 `mai-*`
- 状态：默认、聚焦、禁用；错误 `invalid`（→ `aria-invalid`）或单行 `status="error"`；单行另有 `status="success|warning"`（对齐线上 Input）；`mai-textarea` 仅 `invalid`
- 禁止：另做一套描边色；聚焦不用品牌色；擅自加前缀后缀 / 密码壳 / Select / 三向标签

### 对话框 Dialog

- 现网：`src/components/dialog.tsx`（Content / Header / Footer / Title / Description；`showCloseButton`；宽度靠 className）
- 库：`mai-dialog`（内部原生 `<dialog class="dialog">`）；`heading` / `description`；`size` sm|md|lg；`no-close`；`open` + `show()`/`close()`；默认页脚 `cancel-label` / `confirm-label`（`danger`）；自定义页脚 `slot="actions"`。静态 `.dialog` 仍可供旧页过渡，新产品优先 `mai-dialog`
- 映射：`description`↔`DialogDescription`；`no-close`↔`showCloseButton={false}`；`danger` 确认钮↔`destructive`（非红主题壳）
- 状态：关闭、打开；带说明、无关闭、危险确认、尺寸档
- 禁止：主题图标 / 分割线 / 全屏 / 红皮肤壳；用普通 div 浮层假装对话框；遮罩自己写色值；擅自加 TDesign theme 图标 / 分割线 / 全屏
- 成品页评估：灵感预览 / 市场预览 / Pricing 弹层为域内专用布局（舞台、资源详情、套餐网格），**不**强行改挂 `mai-dialog` 壳，以免吞 specialty 内容；确认/取消类对话框仍用 `mai-dialog`

### 标签 Tag

- 现网：`src/styles/tokens/colors-component.css` 的 `--badge-*`
- 库：`.tag`、`.tag-brand`、`.tag-success`、`.tag-warning`、`.tag-error`
- 状态：中性、品牌、成功、警示、错误
- 禁止：彩色字叠彩色底以外的新语义色；正文用标签色

### 顶栏 Tab Tabs

- 现网：灵感社区、市场和专家类型使用默认文字顶栏。未选中为 400 字重和 60% 主文字色，悬停为完整主文字色，选中为 500 字重。
- 库：`mai-tabs`（`label`、`dense`、`appearance`：default / line / segmented、`value`：受控选中值，写回即选中对应项；点击派发可取消的 `change`（`detail.value`），父级写回 `value` 确认或拒绝；不传时沿用子项 `selected` 旧行为）+ `mai-tab`（`value` / `selected` / `disabled`）；预览 [`library/tabs.html`](../library/tabs.html)
- 状态：默认、悬停、选中、禁用；紧凑 `dense`；line 文案行；segmented 二级玻璃胶囊（36px 底、28px 选中项）
- 禁止：下划线指示条、数量徽标、竖排；另开独立「segmented」标签；整页再抄一份 Tab 样式

### 搜索壳 Search

- 现网：灵感 / 市场顶栏搜索（含清除）
- 库：`mai-search`（`value` / `placeholder` / `clearable` 默认 true / `disabled`；`show` 清除派发 `clear`+`input`）；预览 [`library/search.html`](../library/search.html)。与表单 `mai-input` 分离
- 状态：空、已填（显示清除）、聚焦、禁用
- 禁止：前缀后缀插槽、下拉建议；把浏览搜索硬塞成 `mai-input`

### Chip

- 现网：灵感分类 / 市场分类筛选
- 库：`mai-chips` 横滑宿主 + `mai-chip`（`value` / `selected` / `disabled`）；用户激活时派发冒泡、composed 的 `select`，detail 为 `{value,label}`，target 为当前 Chip。禁用不派发、属性写回不派发、重复激活仍派发；选中态由宿主控制，原生 click 保留。预览 [`library/chip.html`](../library/chip.html)
- 样式与灵感社区共用玻璃胶囊底色和选中阴影，外层高 36px，内边距与间距 4px，选项高 28px，左右内边距 10px，文字 14px / 20px、字重 500。悬停仅加深文字，禁用时降低透明度。
- 禁止：可关闭 Chip、多选状态机做成公共 API

### Toast

- 现网：灵感 / 市场 / Pricing 底部轻提示
- 库：`mai-toast`（`show(text, duration | options)` / `hide(id?)`；`message` / `open` / `position` / `type` / `duration` / `closable` / `max-visible`）；免 id 便捷入口模块级 `toast`（首次 `toast.show` 懒创建托管宿主并复用，`toast.configure` 配置 `position` / `type` / `duration` / `closable` / `maxVisible`，`toast.host()` 访问宿主，`toast.in(doc)` 支持其他 `Document`）；预览 [`library/toast.html`](../library/toast.html)
- 状态：隐藏、显示（默认 1.6s 自动收）、堆叠（`max-visible` 上限内同时可见，超出以 `overflow` 淘汰最早一条，不做隐藏排队）、六种位置、五种类型、自定义时长、悬停或聚焦暂停、页面隐藏或宿主断开暂停、`prefers-reduced-motion` 取消出现动画
- 能力：模块级 `toast` 免手动放 `<mai-toast>` / 免维护 DOM id，首次调用在 `document.body` 懒创建带 `data-mai-toast-managed`、无 `id` 的单个托管宿主并持续复用，宿主移除后下一次调用安全重建，SSR 无 `document` 安全空操作；显式 `<mai-toast>` 多实例与托管宿主相互独立；自定义条目 `id` 原地更新并重置计时、`action` 操作按钮（可取消 `action` 事件）、`closable` 关闭按钮、`content` 传入任意 `Node` 富内容、Esc 关闭并归还焦点、`open-change` / `action` / `dismiss` 事件
- 禁止：隐藏队列 / 延迟排队；整页再抄一份 toast 样式；用 `getElementById` / `querySelector` 取第一个 toast 宿主（常规调用用模块级 `toast`，要独立实例就自己持有显式组件的引用）

### Tooltip

- Figma「MoreAI 典型场景」652:1134（浅色）、1221:2250（深色）。default 和 chat 共用无箭头气泡，圆角 8px，字号 12px，行高 20px，内边距上下 2px、左右 12px，描边 1px。
- 库：`mai-tooltip`（`content` / `slot="content"`、`side` / `align` / `offset` / `delay` / `close-delay` / `appearance` / `open` / `disabled`、`show()` / `hide()`、可取消 `open-change`）；预览 [`library/tooltip.html`](../library/tooltip.html)
- 状态：隐藏、hover 延迟展示、focus 立即展示、移出 / 失焦延迟收起、触屏点按切换、Esc / 外部点击关闭、受控 `open`、禁用、default / chat 外观、长文本换行、富内容、滚动 / resize 重定位、翻转与视口 clamp
- 能力：`data-tooltip-suppress-focus` 回焦抑制、`role="tooltip"` 与自动 `aria-describedby`（保留 / 恢复原值）、`prefers-reduced-motion` 取消动画
- 禁止：引入第三方定位库或依赖浏览器专有锚点定位；用固定深色气泡冒充 default；关闭时抢焦点；整页再抄一份 tooltip 样式

### 头像 Avatar

- 现网：`src/components/avatar.tsx`；定稿动效 chatdemo「AI形象优化」scheme=2（库内 `assets/moreai-orb.png` + `.ai-face`）
- 库：`mai-avatar`（`kind`：face / user / static；face 的 `state`：idle / thinking / streaming / done / error；可选 `label`、`orb-src`）。样式随 `@moreai-carry/ui` 打入 `ai-face.css`；运行时复用 `js/ai-face.js`。静态 `.ai-face` / `.avatar-fallback` 仍可供旧页过渡，新产品优先 `mai-avatar`
- 预览：[`library/avatar.html`](../library/avatar.html)；对话内页 [`demos/conversation-detail`](../demos/conversation-detail/) 可仍挂静态过渡；`demos/assistant-home` 的对话态带动态脸
- 状态：MoreAI 五态 + 用户字标 + 静态缩略；`prefers-reduced-motion` 关闭跟指针与晃动
- 禁止：对话里用字标或静态 PNG 冒充 MoreAI；漏掉名称「MoreAI」（可用 `label="MoreAI"`）；搬 scheme 1/3 或浮层 `drag`；整页再抄一份 `.ai-face` 样式/脚本

### 卡片 Card

- 现网：语义色 `--card` / `--component-border`；市场卡另见下方
- 库：`mai-card`（默认 `padded`，对齐 `.card` + `.card-pad`）。静态 `.card` 仍可供旧页过渡，新产品优先 `mai-card`
- 状态：默认；可关 `padded`
- 禁止：卡片套卡片再套卡片。最多两层；在本标签扩市场/灵感等专用卡变体（资源流用 `mai-feeds`）

### 工具栏 Toolbar（原导航项 + 左侧工具栏）

- 前端接入：通过 `data: ToolbarData` 提供组织、导航、项目/会话、账户与推广信息。未传或清空数据时保留常驻区域，显示空列表与通用账户占位。没有模式参数；示例数据、演示缓存和持久化业务逻辑仅由页面脚本 `js/toolbar-demo.js` 提供，不进入组件包。
- 受控选择为 `activeId`；展开状态为 `state` / `expandedGroups`；`footerContent` 允许挂载稳定的业务节点（签到/套餐等）。组件不修改输入对象、不访问演示存储、不发请求或跳转。
- 事件：`navigate` / `action` 为业务意图（可取消面板关闭），`state-change` / `group-change` 为用户或响应式状态变化；`closePanels()` 用于路由完成后清理面板。参数和 detail 类型从组件入口导出。


- 现网：`sidebar-nav.tsx`、`sidebar.tsx` / `sidebar-toggle.tsx` / `sidebar-user.tsx`（展开 210；收起 64；行高 34；主项间距 4；子项间距 2，左缩进 34；分区间距 8）
- 顺序：Chat、仪表盘、任务、消息通知、云文档、应用与资源。项目列表在最近对话之前。日历在账户旁，收起时在头像上方。
- 库：`mai-toolbar`（`state` expanded|collapsed）。结构仍以 `partials/toolbar.html` 为源，构建时打包结构、图标与内联插图；交互打包 `js/sidebar.js`。应用壳和工具栏样式收进统一 `ui.css`，限定于组件及其浮层；宿主只引入 tokens、ui.css 和组件入口。静态 `data-partial="toolbar"` 仅作过渡。
- 库预览：[`library/sidebar.html`](../library/sidebar.html)；集成标本：[`demos/conversation-detail/index.html`](../demos/conversation-detail/index.html)、[`demos/assistant-home/index.html`](../demos/assistant-home/index.html)
- 项目列表、最近会话和账户入口为常驻结构，缺少数据时展示空态或通用账户占位。项目/会话默认带内置重命名与删除；actions 数组以字符串或 builtin 配置项排列内置操作，可穿插自定义项，显式 [] 隐藏菜单。重命名由 Enter/失焦提交，Escape 取消；删除弹窗确认后发出请求。分别使用 rename/delete 事件，组件不修改数据或保存。
- 工具栏预览的外层文档与控件固定中文；语言切换仅作用于 demo 内部。
- 预览只做内置功能点的最小演示，包含项目右侧重命名图标、条目内编辑、删除确认与排序；确认只记录事件。项目详情、分享、用量和持久化流程留在整页 demo。
- 结构源：改 partial 后跑 `python3 scripts/sync-partial-sources.py`。禁止在整页/「整栏」再手写一份侧栏树。
- 库：整栏 `.sidebar[data-sidebar]`；`.sidebar-nav-primary` + `.sidebar-nav-secondary`（收起态 gap 16）；导航 `.nav-item` / `.is-active` / `.is-disabled`；可展开 `.nav-group` + `data-nav-group-toggle`；历史/项目 `.nav-label` / `.nav-sub`；收起位 `.nav-collapsed-only[data-collapsed-flyout]` + `.sidebar-flyout`
- 状态：导航默认/悬停/选中/禁用；分组开合；侧栏展开/收起；收起态整栏 hover 时组织钮 36×36 内字标↔展开图标（对齐线上）；历史/项目 hover 浮层；升级区（展开可见）；底部个人中心
- 禁止：选中整条黑底或左边框；收起自造二级抽屉；去掉侧栏改顶栏；收起宽写回 50；在组件内部直接处理真实路由/账单（应由宿主监听事件处理）；浮层色写死 hex；library「整栏」与 demos 各维护一份侧栏 HTML

- 通用接入：导航与分组 badge 支持 99+ 及收起态角标；activeId=calendar 选中日历；project.quickActions / collection.headerActions 为图标快捷操作。collection.previewCount / expanded / stickyHeader 管理已加载列表展开与吸顶；吸顶背景覆盖滚动视口边缘，不留内容透出缝隙，collection-change 为可取消请求；远程分页仍交给宿主。
- headerContent / footerContent 为稳定的宿主扩展节点，桌面平台控件仍由宿主实现。响应式以组件库的 560 / 1024px 为准。

### 应用壳 App shell

- React 集成可传 toolbarContent / mainContent 稳定节点，主区使用 portal；contained 适配明确高度的父容器，避免页面整体被撑高。属性挂载和静态 children 二选一，不修改业务路由与上下文。

- 应用壳与工具栏预览各提供独立窄屏示例，可切换 375 / 600 / 1024px 的实际 iframe 视口，支持在 320–1280px 间拖动。在 560–1023px 时左侧导航默认收起为 64px，可手动展开。小于 560px 时工具栏变为 56px 顶栏，菜单和头像分别打开顶部导航与个人面板，恢复桌面时沿用原来的展开或收起状态。

- 应用壳预览只展示最小布局、响应式与稳定节点挂载；灵感社区的搜索、收藏和分类等业务演示留在整页 demo。
- 助手首页 `demos/assistant-home/index.html` 通过 `mai-app-shell` + `mai-toolbar` 接入正式组件；工具栏使用包内资源，保留首页画布与响应式布局，无需额外样式或片段脚本。

- 现网：`src/layouts/DashboardLayout/index.tsx`；对话主区对照 `workbench-pane-card.tsx`（`WorkbenchShell` + `WorkbenchPaneCard`）
- 库：`mai-app-shell` 渲染 `.app` 并投影子节点（典型为 `mai-toolbar` + 主区）。宿主 `display: contents`。不含对话分栏 chrome。
- 结构：`.app` > `.sidebar[data-sidebar]` + 主区（`.main` 或 `.chat-workspace`）。主区只有一块，占满工具栏以外的宽度。工具栏细节见上一节
- 预览：[`library/shell.html`](../library/shell.html)（两栏示意；主区内嵌工作台分栏见下一节，不算外壳第三栏）
- 侧栏底色固定：`--sidebar-canvas` + `--sidebar-gradient`（不随页面换色）
- 主区画布双态：
  - 助理 chat 首页：`.main` > `.home`，白底 + 落地径向洗光，顶满、无 8px 浮层缝
  - 对话内页：`.chat-workspace` 同款 `--sidebar-gradient`，`padding: 8px`，内嵌 `.chat-pane-card`（白底 `rounded-[24px]`）
- 临时 token：`--sidebar-upgrade-*`、`--sidebar-plan-cta`、`--sidebar-muted-label`
- 禁止：在外壳上再切对话列和产物列；把首页落地洗光与对话内页 Workbench 浮层混用；catalog `shell-app.html` 可切换两种主区画布示意

### 工作台分栏 Chat stage

- 现网 / 成品：对话内页 stage（`workbench-pane-card` + ConversationDetail）；库标本 [`library/chat-stage.html`](../library/chat-stage.html)（`mai-chat-stage`，可开合 + 拖缝）
- 组件：`mai-chat-stage`（`@moreai-carry/ui`）；样式 `css/chat-stage.css` 打进 `ui.css`，行为仍共用 [`js/chat-stage.js`](../js/chat-stage.js)（`MoreAIChatStage.mount` / `setOpen`）。旧页可继续直链静态 CSS + JS 过渡
- 结构：挂在应用壳**主区槽位**内 — `.chat-workspace` > `.chat-stage` > `.chat-stage-split[data-open]` + `.chat-main.chat-pane-card` + `.chat-stage-panel` + `.chat-stage-handle`（由组件渲染）
- 整页：新 demo 优先 `mai-chat-stage`；[`demos/conversation-detail`](../demos/conversation-detail/) 暂保留手写 DOM + `MoreAIChatStage.mount`（与线上一致，后续再迁）。产物文件卡见 [`library/file-card.html`](../library/file-card.html)
- 打开入口：`.chat-head` 内 `.chat-open-panel[data-open-stage]`（14×14 侧栏形 SVG，对齐线上 Open side panel）；不要用 `.btn` 文案「打开产物列」冒充
- 产物列 chrome：`.img-preview-bar`（tab 标题 + `.img-preview-close` X + `.img-preview-tool` 收起 icon，均 `data-stage-close`）；不要用文字「关闭」冒充
- 尺度：默认约 15:32，右栏 ≥340，缝 8px；会话锁宽 340 / 480
- 状态：产物列收起 / 展开；拖拽改宽
- 禁止：把产物列做成与侧栏同级的外壳第三栏；在应用壳示意里画成三格线框；整页再抄一份分栏壳样式/拖缝脚本；打开/关闭入口改成文字按钮

### 对话列 Conversation

- 现网结构：`chatdemo/conversations.html`、`chatdemo/三个路线方案.html` 的 `routeThinkHtml`；Thinking 基线 `chatdemo/Thinking场景.html`；产品输入框 `conversation-input.tsx` / 首页 `assistant-ppt-landing.tsx`；加号菜单 `composer-plus-menu.tsx`；对话内页壳对照 `workbench-pane-card.tsx` + ConversationDetail stage
- **不做**单独的 `mai-conversation`：这是编排页，不是原子零件。库标本 [`library/conversation.html`](../library/conversation.html) 挂已有 `mai-avatar` / `mai-thinking` / `mai-file-card` / `mai-composer`
- 列壳 class：`.conversation`、`.messages-inner`、`.user-msg` / `.user-turn`、`.ai-reply`、`.msg-actions` / `.turn-actions`
- 对话内页成品（`demos/conversation-detail/`）：默认侧栏收起 64；主列 `.chat-pane-card`；`Scroll to latest`；顶栏 Open side panel；右侧 `.chat-stage-panel`；底部 `.chat-bottom-fade`；chat chrome 英文
- 状态：用户消息、思考进行中/完成/异常、回复、操作栏；composer；加号菜单；舞台开合
- 禁止：自造思考列表；漏掉 AI 上方动态脸 +「MoreAI」；产品思考用 `.exec-list` / `.exec-dot`；加号菜单缺图标 / 二级面板；把整轮对话塞进一个巨型 `mai-*`

### 对话输入 Composer

- 助手首页与共享 composer-workspace 演示接入内置富文本编辑器：正文内附件/技能标签、资源候选、删除撤销与重做由组件管理；页面只维护本地资源、文件对象和模板应用规则，保留专家/连接器工具区。

- 现网：首页 `AssistantPptLanding`；内页 `ConversationInput variant=figma` + `MessageInputBase`；加号 `composer-plus-menu.tsx` / `assistant-plus-menu.tsx`
- 库：`mai-composer`（`variant` home|chat；展示页 [library/composer.html](../library/composer.html)）。样式 `css/composer.css` + `css/conversation.css`（figma 壳 / 加号）打进 `@moreai-carry/ui`；加号脚本 `js/composer-plus.js`
- home：首页默认工作助手，内置七种模式的输入提示和建议词。首页模板墙使用 `mai-feeds` 的 sm 封面流和 `mai-feed-cover`，只传单张封面，悬停显示标题，不轮播、不显示收藏按钮。点击后在独立预览弹窗中翻页、收藏。确认使用后，PPT 保留草稿并支持最多 3 份模板引用，其他类型按本地模板简介回填文字和一份模板引用，已有草稿、文件或模板时先确认替换。上传附件保留。收藏与灵感社区共享，下载导出本地 HTML 预览。`modes` / `speeds` 只用 JS property 传 `string[]`，`suggestions` 还可传 `{label,value}[]`，不从 HTML attribute 解析 JSON 字符串；建议词 property 传 `[]` 可隐藏。浅色选中 Tab 底 `--bg-color-secondarycontainer-hover`，外壳为半透明玻璃，内面板描边 `--composer-home-panel-rim`。首页整页通过 `js/composer-workspace.js`、`css/composer-workspace.css` 接入演示数据和场景光效；组件预览页独立使用公开接口逐项演示。chat：figma 壳 + 加号 + 发送。整页 `demos/assistant-home`、`demos/conversation-detail` 挂同一实现
- 业务宿主可通过稳定 DOM 节点扩展工具、meta 和建议区，使用 submitEnabled 控制发送条件。原默认输入方式保持兼容，资源、权限和扩展区生命周期由宿主负责。
- 项目菜单、附件标签和发送状态由 mai-composer 提供；项目/附件为受控数据，外部富文本通过同源标签工厂和发送方法接入。展示页与整页共用组件能力，业务请求留在宿主。
- 内置 rich 编辑模式承载正文与标签/资源混排、光标、撤销重做和候选键盘交互。候选按前端主干展示真实资源图标、分组标题和文件路径，不附加逐项类型徽标；选中资源标签的图标为圆形，支持中文后直接输入 /，网址/日期/路径不误触发。组件页按特性提供独立标本，同类首页统一外观，附件示例全部使用支持撤销的内置编辑器；所有 Home 示例复用同一渐变边框绘制，仅在空内容且失焦时显示；页面背景和卡片墙光效在整页展示。编辑区仅使用内置 plain/rich 模式。
- 状态：空 / 可发送、禁用、加号开合、home 模式与速度切换、建议词填入
- 禁止：与 `mai-input` 混用；灵感网格 / 提及 / 技能面板 / 流式停止塞进本标签；library 与 demo 各抄半套输入框

### 思考过程 Thinking

- 视觉与交互真源：[`chatdemo/Thinking场景.html`](https://shao12123.github.io/chatdemo/Thinking%E5%9C%BA%E6%99%AF.html)（等待 / 进行中 / 完成 / 异常 / 生图流）。**不**把整页场景迁进本仓；库页只做可搬运零件切片。
- 分层：`library/thinking.html` = 各态标本 + 用法；Thinking 场景 = 完整流程预览；`demos/conversation-detail` = 对话工作台挂载（可仍用静态 `.think` 过渡，新产品优先 `mai-thinking`）。
- 库：`mai-thinking`（`phase` / `open` / `clock` / `stage` / `steps`；样式随 `@moreai/ui` 打入 `thinking.css`）。点头部派发可取消的 `OpenChange`（`detail.open` 为下一态；React 19 的 `onOpenChange` 直接监听这个名字）：未取消则组件自己翻转 `open`；`preventDefault()` 后由外部写 `open`。**不含**头像 /「MoreAI」标题（身份行另挂 [`library/avatar.html`](../library/avatar.html)）；生图展开 / aurora 仍用 [`js/thinking.js`](../js/thinking.js)
- 契约：内部仍是 `.think.paper-think`；进行中 = 计时行 + stage 头；完成/异常收口 =「已完成 用时…」；步骤 `done|run|fail` 三层 icon 走 `mai-icon`（`xiaoyan-xiao` / `jiazai` / `guanbi-xiao`），图标无底色，步骤连线只画在相邻图标之间的空隙里，随步骤内容高度伸缩；浅色连线用 `--text-color-placeholder`，深色连线用 `--color-gray-10`，对齐 Thinking 场景；头部开合箭头对齐 Thinking 场景单 chevron（朝右，`.open` 时旋转 90°），不用 `zhankai1`/`shouqi1`；步骤 `thumbs` 字段（图片 `{src,name?,key?}` / 失败 / 生成中进度）由组件渲染首行与展开区，缩略图一行 4 格；图片格边框保持透明，浅色底用 `--color-brand-12`，深色底用 `--color-brand-12` 的 12% 透明混合，避免深色下露出浅色描边；开合与插删按图片身份（`key`，缺省退回 DOM 顺序）配对，动画期间被重渲染不闪、不错配；插删时新图淡入、老图按身份平滑滑位补位，不传 `key` 只淡入、不滑位；新图赶上正在播放的滑位或开合时排队，等这一轮自然结束后再渲染，进度文案与已显示的缩略图保持一致，`clock` / `stage` 仍实时更新；只有缩略图增删或展开/收起才滑位
- 禁止：产品演示用 `.exec-list` / `.exec-dot`；自造蓝圈 loading / 红字 Stopped 头；用对话内页冒充 Thinking 完整预览；只在某 demo 页内私写半套

### 图片宫格 Image grid

- 库：`mai-image-grid`（`images` 正常对象数组，用 JS property 传值：`[{src,alt?,name?}]` 或 URL 字符串；不从 HTML attribute 解析 JSON 字符串；`collapsed` 默认 true）。标本挂在 [`library/thinking.html`](../library/thinking.html)，独立预览 [`library/image-grid.html`](../library/image-grid.html)；整页 [`demos/image-grid`](../demos/image-grid/) 挂同一组件。
- 契约：宫格铺满对话列，列宽与输入框同为 `min(var(--messages-max-width), calc(100% - 40px))`；一行最多 4 张，格子 `aspect-ratio: 1`，间距 `--space-1`，圆角 `--radius-lg`，描边 `--component-border`；不足 4 张仍按四列格子尺寸，不拉满整行；超过 4 张默认只显示前 4 张，第 4 张叠 `+N`（N = 总数 − 4）和「查看全部」，点开后向下展开；展开后底部「收起图片」复用 `.think-thumbs-toggle`（文案在前、12px thinking 收起图标在后，字号 12/20，颜色 `--text-color-primary`）。开合高度动画对齐 thinking 缩略图：多出来的行放在裁切区，用 `grid-template-rows` 在 `0fr` / `1fr` 之间过渡，时长 0.5 秒，曲线 `cubic-bezier(0.3, 0.9, 0.3, 1)`，动画中底部渐隐遮罩闪一下；`prefers-reduced-motion: reduce` 时关掉这段动画。点 `+N` 派发 `expand`，点收起派发 `collapse`。每张图是可键盘访问的真实按钮，`aria-label` 取 `alt` / `name` / i18n 默认「图片 N」，有可见焦点圈。点击或键盘（Enter / Space）激活某张图派发 `image-click`（`bubbles: true, composed: true`，`detail: { index, item }`；`index` 按完整 `images` 数组计，`item` 为规范化项）。第 4 张上的 `+N` 只展开，不派发单图点击；收起后隐藏的图片不可聚焦、不触发。
- 与 Thinking 缩略图分开：`mai-thinking` 步骤内仍是 86px 格、失败 / 生成中、身份配对；不要用图片宫格替换步骤 thumbs，也不要把宫格做成 86px 固定格。
- 禁止：demo 再抄一份宫格样式 / 脚本；用文字按钮冒充收起；把宫格里的输入或头像重写成非 MAI 零件。

### 文件卡 File card

- 现网 / 设计：Figma MoreAI 典型场景 FileArtifact（Normal / Hover 下载轨 / Active 中性色描边 / Disable）；类型 md/docx/pdf/png/xlsx/pptx
- 库：`mai-file-card`（`name` / `meta` / `type` / `icon-src`；`variant` artifact\|attach；`selected` / `disabled`；可选 `selectable`）。样式随 `@moreai-carry/ui` 打入 `file-card.css`；下载/关闭用 `mai-icon`（`xiazai` / `guanbi-xiao`）。事件 `activate` / `download` / `remove`
- 类型 icon：[`assets/file-type/`](../assets/file-type/)（md / docx / pdf / png / xlsx / pptx，Figma 矢量），经 `icon-src` 传入
- 分层：`library/file-card.html` = 各态标本；`demos/conversation-detail` 挂 `mai-file-card`（舞台侧静态 ppt 摘要仍可用 `.file-card-icon`）
- 状态：默认、悬停下载、选中、禁用；attach 复用 composerAttachmentTemplate，28px 高、无描边，悬停或聚焦时在左侧显示移除按钮，禁用时隐藏按钮
- 禁止：整页再抄一份文件卡样式；用 `.btn` 文案冒充下载/关闭 icon；在本标签做进度条 / 多文件组

### 错误卡 Error card

- 现网 / 完整预览：`chatdemo/生成异常与恢复.html`（`.net-wrap` / `.net-card` / `.act-primary`「重试」）
- 库：`mai-error-card`（`state` failed\|reconnecting\|recovered；`message`；可选 `status`；`retry-label` 默认「重试」；`open` + 可取消 `dismiss`；`retry`）。样式随 `@moreai-carry/ui` 打入 `error-card.css`。主钮必须 `.act-primary`，不用 `mai-button` / 描边「重新生成」
- **不含** `.msg-notice` +「继续生成」（用户停止 / 达上限，旁系；库页仅对照示意）
- 分层：`library/error.html` = 各态标本；对话成品可仍用静态 `.net-wrap` + `js/error-card.js` 过渡，新产品优先 `mai-error-card`
- 状态：失败可重试、重连中 + status、已恢复（绿勾约 1s 收起）、× 关闭
- 禁止：白底描边「重新生成」；红边失败框；用 `.btn` 冒充主按钮；把用户停止 / 达上限写成错误卡；把 failed / reconnecting / recovered 拆成多个 `mai-*`。操作栏「重新生成」是另一套

### 提示块 Tip / 补充信息卡 Ask

- **暂不入库**：无 `library/tip-ask.html` / prompt；对话 demo 里若仍挂 `.tip` / `.ask-card` 仅作场景零件，不算组件库交付
- 真源仍见 chatdemo §8.1（`tip_block`）与 `模糊需求场景.html`（完整 `article.ask`）

### 设置区块 Settings

- 现网：`src/pages/Dashboard/Settings/components/account-section.tsx`、`model-provider/model-provider-section.tsx`
- 库：`.settings`、`.panel`、`.setting-row`
- 状态：有数据、空、加载、失败
- 禁止：把完整设置树（账号、账单、组织等全部栏目）一次做进 demo。一次只做一个区块

### 专家·技能·连接器 Market（成品页）

- 现网：`src/pages/Dashboard/Market/`（experts / skills / connectors）；共用卡 `shared/components/market-resource-card.tsx`
- 外观：复用首页与灵感社区的中性色、文字页签和胶囊筛选，场景与资源图标保留原色，详见[市场主题规范](../prompts/market.md)。
- 成品：[`demos/market/`](../demos/market/)；共用 [`css/market.css`](../css/market.css) + [`js/market.js`](../js/market.js)。**只挂整页**，不进组件画廊 / `library` 侧栏（同灵感社区、对话内页）
- 状态：三 Tab 浏览、搜索；专家（场景区 / 分类 / identity「召唤」/ 详情：版本+专家帮你做）；技能（精选+推荐 / 卡片「+」/ 安装弹层）；连接器（自定义入口 / 连接双标弹层）；操作为本地演示；无 kit-bar。顶栏挂 `mai-tabs`/`mai-tab`/`mai-search`/`mai-chips`/`mai-toast`（纯文字 Tab）；专家类型用无计数文字页签，公开目录使用静态快照，分类和排序用与灵感社区共用的玻璃胶囊；专家 / 技能 / 连接器网格挂 `mai-feeds`（`preset="expert"` 配 `mai-feed-expert` / `preset="compact"` 配 `mai-feed-skill`、`mai-feed-connector`）；详情弹窗由三类市场卡内置，主 CTA 挂 `mai-button`；顶栏 specialty 钮仍本地
- 禁止：改市场卡片的标题字号和 48px 图标尺寸；在卡片里接安装 / 上传 / 导入 / 自定义 MCP / 授权接口；场景轮播、精选条头、预览弹层留整页

### 资源流封面 Feeds

- 市场卡详情与市场页原布局一致：专家 / 团队示例标题、技能版本区、连接器双标识连接界面均内置于卡片，展示页提供完整市场数据标本。
- 内置详情迁入远端浮层配色：浮层使用 `--popover`，暗色内容与操作分层使用中性色；保留详情数据同步及市场分类吸顶。
- 封面自动播放标本使用 30 fps、90 帧连续环绕运动的 3 秒静音视频和同源首帧封面；打开详情后同一视频自动播放，弹窗提供收藏和下载，关闭后停止详情播放；演示数据标签在详情封面左上角显示。

- 封面卡展示页包含「3 秒视频 · 自动播放」案例：本地静音 MP4，复用卡片的视口播放与离开暂停行为。

- `mai-feeds preset="cover"` 挂组件库样式，尺寸写在网格上：`size="sm"` 为首页小卡（间距 16px，描边 1px，标题叠在封面底部、悬停 / 键盘聚焦浮现），`size="lg"`（默认）为灵感社区大卡（标题叠在封面底部，个人收藏中才在下方常显）。
- 卡片用 `mai-feed-cover`：`heading`（兼容 `title`） / `cover` / `slides`（同一份 PPT 的内页，悬停每 1.4 秒翻页、离开复位、无圆点；上游旧的 `previews` 字段并入 `slides`，不再单独存在；属性为逗号分隔串，JS 可传数组，`data:` URI 用数组）/ `favoritable` + `favorited` 受控（点击只发 `favorite`，已收藏星标用 `--inspire-favorite` 金色）。收藏状态和搜索由页面管理，详情弹窗由卡片内置，个人收藏使用 `.is-fav` 保留卡片下方的标题。见[资源流示例](../library/feeds.html)。
- 技能卡操作提示：`mai-feed-skill` 的操作按钮与状态复用 `mai-tooltip`（hover / focus、150ms、`appearance="chat"`），对齐前端 `MarketActionTooltip`；更多、安装（含安装中）、已安装、聊天、置顶 / 取消置顶、启用 / 关闭有对应提示，保留 `aria-label` 并替换操作按钮原生 `title`。禁用 / 不可用触发元素外包可聚焦 span；hoverOnly 显隐、操作区宽度测量、菜单焦点与事件行为不变。共享菜单的 tooltip 为可选开关，仅技能卡开启，其它卡片默认不扩大；批量 Checkbox 不加提示。

### 灵感社区 Inspire（成品页）

- 现网：`src/pages/Dashboard/Inspire/index.tsx` + `ppt-templates/*`（预览弹层）
- 成品：[`demos/inspire/`](../demos/inspire/) 挂首页灵感社区同一套样式和脚本，见 [`demos/assistant-home/inspire/`](../demos/assistant-home/inspire/)。两处共用 [场景数据](../demos/assistant-home/inspire/data.js)
- 状态：PPT演示 / 收藏、分类 chips、搜索、模板网格（`mai-feeds preset="cover"` 配 `mai-feed-cover`，收藏用 `favoritable` / `favorited` 受控）、收藏空态插画、卡片内置预览弹层（按工作类型分为 PPT 横向翻页、文档 / 数据纵向慢滚、创意 / 研究媒体铺满；收藏 / 下载 / 使用模板）。顶栏 / chip / toast 挂 `mai-tabs`（`mai-icon`）/`mai-search`/`mai-chips`/`mai-toast`
- 禁止：做成 PPT 编辑器或落地页编辑器；接真实模板下载 / 上架接口

灵感封面卡内置预览沿用视口居中布局与缓入缓出的长页滚动（8–16s）；下载中显示转圈状态，中文主操作为「做同款」。这些行为由组件库统一提供，应用侧只接业务事件。

### Pricing 套餐弹层（成品页）

- 现网：`src/pages/ppt-ai-landing/components/landing-pricing-modal.tsx` + `pricing-plans.tsx`（本地对照 `moreai-electron`）
- 成品：[`demos/pricing/`](../demos/pricing/)；共用 [`css/pricing.css`](../css/pricing.css) + [`js/pricing.js`](../js/pricing.js)。**只挂整页**，不进组件画廊 / `library` 侧栏
- 入口：侧栏个人中心「升级套餐」（`data-pricing-open` / `.user-menu-cta.is-upgrade`）；成品页默认关闭弹层
- 状态：Choose a plan 弹层、Monthly/Yearly（Save 2 months，挂 `mai-tabs` `appearance="segmented"`）、Free/Starter/Standard（Most Popular）/Pro 四卡、关闭与升级示意；无 kit-bar。舞台入口挂 `mai-button`；轻提示挂 `mai-toast`；套餐卡 CTA 保留 `.pricing-cta` specialty
- 禁止：接支付 / 登录 / 账单接口；在 demo 里写死支付跳转；未单独授权时不要做成组件库零件

## 明确不做

- Office / 云文档编辑器、PPT 落地页和模板编辑器（**灵感社区浏览成品页除外**）、Excalidraw、会议房间、日历全月视图、数据库、代码编辑器
- 登录页整页（登录色已收进 `tokens/tokens.css` 的 `--login-*`；页面本身不做）
- 把本库发布成 npm，或让 Electron 直接 import
- 拖拽搭建器
- 真实模型、账号、市场安装请求、真实支付结算

## 对照表怎么用

开发落地时按上表的「现网」路径找实现，按库里的 class 和 token 名对齐外观。交付格式见 [HANDOFF.md](HANDOFF.md)。

- Composer 预览补齐左下角自定义工具区、开启连接器、已选专家和正文技能标签示例。前端工具区保持业务实现，组件编辑区不支持替换。建议词空框悬浮预览，点击填入后聚焦并置尾。
