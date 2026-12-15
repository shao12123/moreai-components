# 组件目录

只记录已经实现、并得到明确授权的公共组件。没写在这里的，不是公共组件：不要新建，也不要在页面里假装已经有。

新增或下线组件时，先得到人为明确授权，再改这一份。

| 名称 | 标签 | 描述 | 展示页 |
| --- | --- | --- | --- |
| 按钮 | `mai-button` | 操作按钮。变体 primary / secondary / outline / ghost / danger / brand-outline / danger-outline / link / danger-ghost；尺寸 md / sm / lg / icon；支持 disabled、loading（左侧 spinner+文案）、type、slot 内 16px 图标。对齐 `.btn` 与线上 `button-variants` 交集；库名 primary/danger ↔ 线上 default/destructive。不做 pill/正圆 icon。 | [library/button.html](../../library/button.html) |
| 标签 | `mai-tag` | 短状态标签。变体 neutral / brand / success / warning / error。视觉对齐 `css/base.css` 的 `.tag`，颜色只走 token。不要把标签色用到正文上。 | [library/tag.html](../../library/tag.html) |
| 顶栏 Tab | `mai-tabs` / `mai-tab` | 浏览顶栏 Tab。`mai-tabs` 为 tablist（可选 `label`、`dense`）；项为 `mai-tab`（`value` / `selected` / `disabled`；子节点投影文案，**可选** `mai-icon` / SVG）。点击同步 `selected` 并冒泡 `change`（`detail.value`）。不做下划线指示条、数量徽标、竖排。 | [library/tabs.html](../../library/tabs.html) |
| 搜索壳 | `mai-search` | 带左侧搜索图标与可选清除钮的搜索框。`value` / `placeholder` / `clearable`（默认 true）/ `disabled`；`show` 清除去除文案并派发 `clear` + `input`。对齐灵感/市场顶栏，与表单 `mai-input` 分离。不做前缀后缀插槽、下拉建议。 | [library/search.html](../../library/search.html) |
| Chip | `mai-chips` / `mai-chip` | 筛选 Chip 横滑行。`mai-chips` 只做布局宿主（脚本可 `innerHTML`）；`mai-chip` 为项（`value` / `selected` / `disabled`）。不做可关闭、多选状态机。 | [library/chip.html](../../library/chip.html) |
| Toast | `mai-toast` | 底部居中轻提示。`show(text, duration?)` / `hide()`；`open` + `message`。对齐灵感/市场/Pricing 示意 Toast。不做队列堆叠、操作钮、角落定位。 | [library/toast.html](../../library/toast.html) |
| 图标 | `mai-icon` | iconfont 图标。内部是 svg + use。`name` 用字形类名，尺寸 sm / md / lg，单色图标继承当前文字色。字形更新见 [CHANGELOG.md](src/icons/CHANGELOG.md)。全部图标从展示页进入清单。 | [library/icon.html](../../library/icon.html) |
| 输入 | `mai-input` | 单行输入。对齐 `.field` 与线上 `Input`：默认 / 聚焦 / 禁用；错误 `invalid` 或 `status="error"`；另有 `status="success\|warning"`。可选 `label`（组件内标签）。不做前缀后缀、密码壳、Select。 | [library/input.html](../../library/input.html) |
| 文本域 | `mai-textarea` | 多行输入。对齐 `.textarea` 与线上 `Textarea`：默认 / 聚焦 / 禁用；仅 `invalid`（无 success / warning）。可选 `label`。 | [library/input.html](../../library/input.html) |
| 思考过程 | `mai-thinking` | 对话思考切片（不含头像 /「MoreAI」标题）。`phase`：waiting / running / done；可选 `open`、`clock`、`stage`、`steps` JSON；步骤可带 `thumbs`（图片 `{src,name?,key?}` / 失败 / 生成中进度），首行与展开区由组件渲染，缩略图一行 4 格，行数 ≥ 2 才可展开收起；开合与插删按图片身份（`key`，缺省退回 DOM 顺序）配对，动画期间被重渲染也不闪、不错配；插删时新图淡入、老图按身份平滑滑位补位，不传 `key` 只淡入、不滑位。头部开合箭头对齐 Thinking 场景单 chevron（朝右，展开旋转 90°），不用 `zhankai1`/`shouqi1`。开合默认内建；监听可取消的 `OpenChange`（`detail.open` 为下一态，React 19 用 `onOpenChange`）并 `preventDefault()` 后，由外部写 `open`。生图 aurora 需 `js/thinking.js`。身份行见头像页。 | [library/thinking.html](../../library/thinking.html) |
| 对话框 | `mai-dialog` | 原生 `<dialog class="dialog">` 壳。`heading` / `description`；`size` sm\|md\|lg；`no-close`（对齐 showCloseButton=false）；`open` + `show()`/`close()`；默认页脚 `cancel-label` / `confirm-label`（`danger` 时确认用危险钮）；自定义页脚用子节点 `slot="actions"`。可取消 `open-change`。不做主题图标 / 分割线 / 全屏 / 红皮肤壳。 | [library/dialog.html](../../library/dialog.html) |
| 头像 | `mai-avatar` | 对话 MoreAI 动态脸（`kind` 默认 face；`state`：idle / thinking / streaming / done / error；可选 `label`、`orb-src`）+ 用户字标（`kind="user"`）+ 画廊静态缩略（`kind="static"`，`size` md\|lg）。样式打入 `ai-face.css`。不做 scheme 1/3 / 浮层 drag；对话禁止用字标或静态图冒充 MoreAI。 | [library/avatar.html](../../library/avatar.html) |
| 卡片 | `mai-card` | 交互/成组内容容器。对齐 `.card`；默认 `padded`（`.card-pad`）。最多两层，禁止卡片套卡片再套卡片。市场等专用卡不在本标签扩变体。 | [library/card.html](../../library/card.html) |
| 文件卡 | `mai-file-card` | 对话产物卡 / 输入区 attach。对齐 `.file-card`；`type` md\|docx\|pdf\|png\|xlsx\|pptx；`variant` artifact\|attach；`name` / `meta` / `icon-src`；`selected` / `disabled`；可选 `selectable`。事件 `activate` / `download` / `remove`。样式打入 `file-card.css`；下载/关闭走 `mai-icon`。不做进度条、多文件组。 | [library/file-card.html](../../library/file-card.html) |
| 错误卡 | `mai-error-card` | 生成中断灰底卡。对齐 `.net-wrap` / `.net-card`；`state` failed\|reconnecting\|recovered；`message` / 可选 `status`；`retry-label` 默认「重试」；`open` + 可取消 `dismiss`；`retry`。样式打入 `error-card.css`；主钮必须 `.act-primary`。不含 `.msg-notice`「继续生成」。 | [library/error.html](../../library/error.html) |
| 对话输入 | `mai-composer` | 对话输入框。`variant` home\|chat：首页含模式 Tab、积分、速度、建议词；内页为 figma 壳 + 加号 + 发送。加号挂 `js/composer-plus.js`。事件 `submit` / `mode-change` / `speed-change` / `plus-select` / `suggest`。不做灵感网格、提及、技能面板、流式停止。与表单 `mai-input` 分离。 | [library/composer.html](../../library/composer.html) |
| 工具栏 | `mai-toolbar` | 左侧应用工具栏。`state` expanded\|collapsed（反射）。宿主 `display: contents`；DOM 真源 [`partials/toolbar.html`](../../partials/toolbar.html)（经 `window.MoreAIPartialSources` 或 `MoreAIPartials.mountOne`）；交互打包 `js/sidebar.js`。页面另链 `css/shell.css` + 建议 `js/partial-sources.js`（图标）。可内嵌已有 `[data-sidebar]`。 | [library/sidebar.html](../../library/sidebar.html) |
| 应用壳 | `mai-app-shell` | 两栏外壳：渲染 `.app` 并投影子节点（典型为 `mai-toolbar` + 主区）。宿主 `display: contents`。不含对话分栏 / 顶栏 chrome。主区画布仍由页面 `.main` / `.chat-workspace` 负责。 | [library/shell.html](../../library/shell.html) |
| 工作台分栏 | `mai-chat-stage` | 对话内页主区分栏（对话列 + 产物列）。对齐 `css/chat-stage.css` + `js/chat-stage.js`（`MoreAIChatStage.mount` / `setOpen`）；`heading` / `panel-title`；`open` + `show()`/`close()`；可取消 `open-change`。默认子节点进对话列，子节点 `slot="panel"` 进产物列。开合入口为 `.chat-open-panel` 与产物列 X / 收起 icon，勿用文字按钮。 | [library/chat-stage.html](../../library/chat-stage.html) |
