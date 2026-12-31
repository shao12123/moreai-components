# @moreai-carry/ui

MOREAI Web Components（Lit 3，light DOM）。已有组件以 [catalog.md](catalog.md) 为准。

npm 包名用发布账号 scope `@moreai-carry`（`@moreai` 组织已有其他维护者占用）。

- `mai-button`：对齐本仓库 `css/base.css` 的 `.btn`。五变体、`sm`、禁用、加载。颜色只走 `tokens/tokens.css`。
- `mai-tag`：对齐本仓库 `css/base.css` 的 `.tag`。中性 / 品牌 / 成功 / 警示 / 错误。颜色只走 `tokens/tokens.css`。
- `mai-icon`：iconfont 项目 5245901。内部是 svg + use，`name` 用字形类名。更新记录见 [src/icons/CHANGELOG.md](src/icons/CHANGELOG.md)。

## 安装

```bash
npm install @moreai-carry/ui @moreai-carry/tokens
```

## 构建

```bash
pnpm install
pnpm --filter @moreai-carry/ui build
pnpm --filter @moreai-carry/ui test
```

产物：

- `dist/mai.esm.js` / `dist/mai.iife.js`（IIFE 会自动注册清单里的组件）
- `dist/mai-button.js` 等按需入口，以及它们共用的 `dist/chunks/*.js`（部署时要连 chunks 一起带上）
- `dist/ui.css`
- `dist/types`

应用壳与工具栏的结构、图标、插图和交互都随组件包提供；样式包含在 `ui.css`，无需额外引入 `shell.css` 或 `partial-sources.js`。静态画廊仍可使用 `css/` 作为过渡。

## 用法

CDN / 静态页：

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moreai-carry/tokens@0.1.1/dist/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moreai-carry/ui@0.1.0/dist/ui.css">
<script src="https://cdn.jsdelivr.net/npm/@moreai-carry/ui@0.1.0/dist/mai.iife.js"></script>

<mai-button>保存</mai-button>
<mai-button variant="outline" size="sm">取消</mai-button>
<mai-button variant="danger" disabled>删除</mai-button>
<mai-button loading>保存中</mai-button>
<mai-tag>默认</mai-tag>
<mai-tag variant="brand">品牌</mai-tag>
<mai-icon name="sousuo" label="搜索"></mai-icon>
```

ESM（全量注册）：

```js
import '@moreai-carry/tokens';
import '@moreai-carry/ui/ui.css';
import '@moreai-carry/ui';
```

按需加载（ESM）：只注册你导入的组件，其余标签不会注册。

```html
<link rel="stylesheet" href="../../tokens/tokens.css">
<link rel="stylesheet" href="./dist/ui.css">
<script type="module" src="./dist/mai-thinking.js"></script>

<mai-thinking phase="done" clock="已完成 用时1分34秒" steps='[{"status":"done","title":"起草回答","note":"归纳机会与风险。"}]'></mai-thinking>
```

- 入口和 `dist/chunks/` 是相对引用，整个 `dist/` 目录一起部署、一起升级。
- 样式仍只有一份 `ui.css`，按需的是 JS；组件样式没拆。
- 走打包器时写 `import '@moreai-carry/ui/mai-thinking'`，效果相同。
- `mai-thinking` / `mai-dialog` 内部用 `mai-icon`（dialog 页脚还用 `mai-button`）；`mai-avatar` 打入动态脸运行时。导入会一并带上依赖 chunk；`mai-button` / `mai-tag` / `mai-input` / `mai-textarea` 只带各自代码和公共运行时。
- 需要一次性注册全部组件时仍用 `import '@moreai-carry/ui/register'` 或 IIFE。

## 语言

内置 `zh-CN`（默认）和 `en-US`。组件自己的按钮、占位、无障碍标签会跟着变；调用方传入的标题、步骤、插槽和显式属性不会被翻译。

```js
import { getLocale, setLocale, t } from '@moreai-carry/ui';

setLocale('en'); // zh / zh-CN / en / en-US；其它值回到 zh-CN
getLocale(); // 'en-US'
t('dialog.close'); // 'Close'
```

静态页用全局对象：`MoreAI.setLocale('en-US')`、`MoreAI.getLocale()`、`MoreAI.t(key)`。

单个组件可写 `locale="en-US"`，只覆盖这一实例；不写则跟随全局。已有的文案属性（如 `wait-message`、`placeholder`、`heading`）优先于内置词条。

本地预览：构建后打开 `packages/components/demo.html`。

## 之后加组件

先得到人为明确授权。没授权不要加。清单见 [catalog.md](catalog.md)，规则见仓库根目录 [AGENTS.md](../../AGENTS.md)。

1. 在 `src/components/` 实现，继承 `MaiElement`，用 `@customElement('mai-xxx')` 注册
2. 在 `src/styles/ui.css` 补样式，选择器挂在组件名下，只写 `var(--…)`
3. 在 `src/register.ts` import
4. 加 `src/components/*.test.ts`
5. 加 `vite.config.esm.ts` 的按需入口，并在 `package.json` 补同名子路径导出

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

### 灵感社区预览类型

`work-type` 与前端一致：`doc-writing` 文档和 `data-analysis` 数据报告纵向慢滚到底（每像素 15ms、至少 10s），停在底部，手动滚动接管；只有旧装裱文档做 A4 裁边，数据报告不裁边。`ppt-making` 为横向翻页，支持缩略图、拖动、触控板和方向键 / Home / End；`creative-design`、`deep-research` 只铺一张视频 / GIF / 封面。空类型保留既有 motion-src / slides 识别。

`detailPages`（仅 JS 数组）可传独立于列表封面的完整预览页；为空时用 cover + slides。`preview-only` 仅禁用使用按钮。详情按前端 1060×550 尺寸约束，右侧栏 275px；媒体铺满左侧画布，收藏 / 下载在说明下方，使用按钮在侧栏底部。数据标签固定左上；图片、视频、滚动动画在关闭时清理。减少动态效果时长页直接停到底部。


## 工具栏接入前端

`mai-toolbar` 通过 `data` 接收组织、导航、项目/会话和账户数据。未提供或清空数据时保留常驻区域，显示空列表与通用账户占位，不需要模式参数。组件不包含演示数据、不读写演示存储、不跳转路由、不请求或保存业务数据。演示页单独加载页面控制器，提供示例数据并监听相同的公开事件。

`activeId` 由宿主控制选中项；`state` 和 `expandedGroups` 管理展开状态；`footerContent` 可承载稳定的 React portal 节点。监听 `navigate`、`action` 处理路由/接口，监听 `state-change`、`group-change` 同步视图状态，路由完成后可调用 `closePanels()`。

相关类型：`ToolbarData`、`ToolbarItem`、`ToolbarNavItem`、`ToolbarProject`、`ToolbarCollection`、`ToolbarAction`、`ToolbarNavigateDetail`、`ToolbarActionDetail`、`ToolbarStateChangeDetail`、`ToolbarGroupChangeDetail`。完整参数与事件 payload 见工具栏预览页；仍只需要统一的 Token、ui.css 与组件脚本。

项目列表、最近会话与用户入口常驻；未传数据时为零条目和通用账户占位。项目/会话的 `actions` 默认 `['rename', 'delete']`，顺序即菜单位置，可插入自定义动作对象；`[]` 隐藏菜单，`{ builtin: 'delete', disabled: true }` 禁用内置项。

项目内置重命名在右侧提供图标按钮，菜单中的重命名顺序仍由 actions 控制。项目/会话重命名在条目内直接编辑，自动聚焦全选，Enter 或失焦提交、Escape 取消；空值和未改变名称只退出、不发事件。删除复用 `mai-dialog` 确认，分别发出 `rename`（id/section/projectId?/previousLabel/label）和 `delete`（id/section/projectId?/label）。组件不改输入对象、不保存、不级联删除。事件可取消以保持行内编辑或删除弹窗打开，保存完成后可调用 `closePanels()`；数据项被移除、禁用或改名时取消过期编辑/弹窗；无关数据刷新保留行内输入与光标。

工具栏补充：导航/分组 `badge` 支持零值隐藏、99+ 和收起态；`activeId="calendar"` 控制日历高亮。项目 `quickActions` 和集合 `headerActions` 使用 `{ id, label, icon, disabled? }`，只发出 `action`。集合 `previewCount` / `expanded` / `stickyHeader` 管理已加载条目的展开、收起和吸顶，`collection-change` 可取消；`hasMore` 仍由宿主处理远程分页。顶部 `headerContent` 与底部 `footerContent` 都保留宿主节点及状态。

应用壳可用 `toolbarContent`（mai-toolbar 节点）和 `mainContent`（带 main 类的主区节点）接收稳定挂载点，React 通过 portal 渲染主区；不要混用动态直属 children。`contained` 填满具有明确高度的父容器并保留主区滚动。响应式统一遵循组件库：小于 560px 顶栏、560–1023px 收起侧栏、1024px 起桌面布局。
