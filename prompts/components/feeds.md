在我的 MOREAI demo 里加入「资源流」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-feeds` + `mai-feed-cover` / `mai-feed-expert` / `mai-feed-skill` / `mai-feed-connector`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/feeds.html

## 落点

灵感封面流用 `mai-feed-cover`（cover 规格），市场专家卡用 `mai-feed-expert`（identity 规格），技能与连接器用 `mai-feed-skill` / `mai-feed-connector`（overlay 规格，对齐前端市场卡）；专家 / 技能 / 连接器的默认行为、交互与视觉以前端 `MarketResourceCard` 体系为准，`source` 区分目录与个人库。搜索、空态、权限、菜单内容、业务请求、埋点留在页面；详情弹窗由卡片内置。

## 我要改成

（写清：用哪张卡、展示状态、字段、事件、插槽）

## 封面尺寸与收藏

- 封面流尺寸写在网格上：`<mai-feeds preset="cover" size="sm">` 是首页小卡（间距 16px，描边 1px，标题叠在封面底部，悬停 / 键盘聚焦浮现）；`size="lg"`（默认）是灵感社区大卡，标题叠在封面底部，个人收藏中才在下方常显。
- 卡片用 `title`（JS 属性 `heading`）和 `cover`；多图用 `slides="page-2.png,page-3.png"`，首图由 `cover` 给出，悬停每 1.4 秒横滑一页、离开复位、无圆点。JS 也可直接给 `card.slides = ['page-2.png', 'page-3.png']`；`data:` URI 自带逗号，必须用数组传。
- 收藏用 `favoritable` + `favorited`（受控）：组件发 `favorite`（`detail.favorited` 为期望状态），页面写回 `favorited`。已收藏星标使用 `--inspire-favorite` 金色。
- 视频自动播放示例见封面卡展示页「3 秒视频 · 自动播放」：`motion-src` 指向 MP4，`motion="view"` 进入视口后静音循环播放、离开暂停；案例使用仓库自带的 3 秒素材。

## 硬约束

1. 用 `mai-feeds` 的 `preset="cover" | "expert" | "compact"` 排版；不要自己写列数 / 列距 / 行距，也不要给卡片加外观控制属性。
2. 四张公开卡：`mai-feed-cover`、`mai-feed-expert`、`mai-feed-skill`、`mai-feed-connector`。业务状态由属性驱动、操作发意图事件，详情开合由卡片管理；不要再用旧通用卡加 `variant` 的写法，也不要把卡片收成一张通用卡。
3. 专家卡头像可用 `mark-src`（优先于 `mark`），没有图片时用 `mark` 和 `mark-color`。颜色只写 `var(--…)`，尺寸和字阶取库 tokens；要改视觉效果请在 `packages/components` 里给语义化 token / 状态样式，不要在页面用 `className` / px 覆盖。
4. 图标、操作扩展用插槽：专家 / 技能 / 连接器支持 `slot="icon"`、`slot="menu"`（四类卡都支持详情插槽，封面卡收藏用 `favoritable` / `favorited`）。菜单项带 `data-action`，组件发 `menu-select`。
5. 业务状态受控：点击只发意图事件（`install` / `cancel` / `toggle` / `pin` / `select` / `connect` / `reconnect` / `status` / `favorite` 等），由页面写回属性。
6. 不扩 `mai-card`。

## 四类卡片内置详情

点击卡片主体默认打开详情；关闭钮、Esc 和遮罩关闭并恢复焦点。选择模式仍只选择，动作按钮不打开详情；连接器状态点打开本卡详情。

- `detail-open` / `detailOpen` 可直接控制开关；`showDetail()` / `closeDetail()` 发可取消的 `detail-open-change`（`{ id, title, open }`）。直接赋值不发事件。
- `detail-description` 覆盖简介，`detail-version` 显示版本，JS 属性 `detailExamples = ['示例']` 提供示例按钮；异步查询后写回即可。
- `slot="detail"` 追加正文；`slot="detail-actions"` 替换操作区。关闭时不显示这些内容，重开保留原节点和监听器。
- 封面详情按媒体类型预览：静图使用翻页与缩略图，GIF 展示动图，视频打开后静音循环播放且不显示原生控制条；关闭或卸载时停止详情视频，弹窗打开期间暂停卡片背景视频。详情视频优先于静图，与卡片悬停模式无关；收藏、下载等属性更新不会重新启动播放。`badge` 在详情封面左上角显示；数据类型未传时使用内置「演示数据」词条。收藏发 `favorite`，使用发 `use`；`downloadable` 显示下载入口并发 `download`，`download-state` 接收 idle / busy / success。
- 专家发 `chat`；技能按状态发 `install` / `chat`；连接器按状态发 `connect` / `reconnect` / `cancel` / `chat`；示例点击发 `example`（含 `prompt`）。业务请求和业务状态仍由页面负责。
- 旧页面保留外部详情时，须设置 `detail-disabled` 或取消 `activate`，避免重复打开；新页面不再监听 activate 来拼弹窗。

### 市场详情布局

专家详情按市场页展示头像、标题与别名、标题下方召唤、简介、完整标签、版本和示例；`kind="expert"`（默认）显示「专家帮你做」，`kind="team"` 显示「团队帮你做」。技能详情保留标题下方安装 / 聊天、版本和「试试这样用」。连接器详情使用居中的 MoreAI 与服务双标识、连接标题、说明、连接操作和示例，不显示技能版本区。三类布局均由卡片内部实现，展示页的「市场详情 · 完整示例」复用市场数据。

### 技能卡操作提示

技能卡的操作按钮与状态点复用 `mai-tooltip`（hover / focus、延迟 150ms、`appearance="chat"`），对齐前端 `MarketActionTooltip`；更多、安装（含安装中）、已安装、聊天、置顶 / 取消置顶、启用 / 关闭各有对应提示，保留 `aria-label`，不再给操作按钮加原生 `title`（标题 / 描述截断的 title 保留）。禁用 / 不可用的触发元素外包可聚焦 span，悬停与键盘聚焦仍显示提示；hoverOnly 显隐、操作区宽度测量、菜单开合后的焦点与事件不受影响。共享菜单的 `tooltip` 为可选开关，默认关闭，仅技能卡开启；批量勾选的 Checkbox 不加提示。

### 灵感社区预览类型

`work-type` 与前端一致：`doc-writing` 文档和 `data-analysis` 数据报告纵向缓入缓出滚到底（慢起步后加速，每像素 10ms，限制在 8–16s），停在底部，手动滚动接管；只有旧装裱文档做 A4 裁边，数据报告不裁边。`ppt-making` 为横向翻页，支持缩略图、拖动、触控板和方向键 / Home / End；`creative-design`、`deep-research` 只铺一张视频 / GIF / 封面。空类型保留既有 motion-src / slides 识别。

`detailPages`（仅 JS 数组）可传独立于列表封面的完整预览页；为空时用 cover + slides。`preview-only` 仅禁用使用按钮。详情按前端 1060×550 尺寸约束，右侧栏 275px；媒体铺满左侧画布，收藏 / 下载在说明下方，使用按钮在侧栏底部。数据标签固定左上；图片、视频、滚动动画在关闭时清理。减少动态效果时长页直接停到底部。

详情浮层使用 `--popover`，暗色内容层使用 `--muted`，悬停和次级操作使用规范按钮色；市场详情操作复用 `mai-button` 默认尺寸。整页只同步卡片详情数据和筛选吸顶，不再维护另一套弹窗。

内置弹窗在视口居中，显式设置定位和自动外边距以兼容宿主页面的样式重置。下载 busy 状态在详情中显示转圈图标（减少动态效果时停转）；封面详情中文操作按钮为「做同款」，preview-only 仍显示「仅供预览」。
