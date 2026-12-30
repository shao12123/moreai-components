# 对话输入 `mai-composer`

首页与对话内页共用的输入框。

## 用法

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="packages/components/dist/ui.css">
<script src="packages/components/dist/mai.iife.js"></script>

<mai-composer variant="chat" placeholder="有什么想问的"></mai-composer>

<div class="home-stage">
  <div class="home-title" aria-live="polite"></div>
  <div class="home-composer-mount">
    <mai-composer id="home-demo" variant="home"></mai-composer>
  </div>
</div>

<!-- 在组件库仓库内接入和整页相同的演示数据及交互 -->
<link rel="stylesheet" href="css/composer-workspace.css">
<script src="js/partial-sources.js"></script>
<script src="demos/assistant-home/inspire/data.js"></script>
<script src="demos/market/data.js"></script>
<script src="js/composer-workspace.js" data-target="#home-demo"></script>
```

## 属性

- `variant`：`home` | `chat`（默认 chat）
- `placeholder` / `value` / `disabled`
- `mode` / `speed`（home）
- `credits-text` / `credits-hidden`（home）
- `modes` / `speeds`：`string[]`；`suggestions`：`(string | {label,value})[]`，仅用 JS property 传数组（如 `composer.suggestions = ['帮我写一份方案']`），不接受 HTML attribute 的 JSON 字符串；省略用内置默认，`suggestions = []` 隐藏建议词
- 首页建议词是胶囊按钮，文字默认 `--text-color-secondary`，悬停 `--text-color-primary`
- 首页模式选中底浅色用 `--bg-color-secondarycontainer-hover`，外壳使用半透明玻璃，项目选中底用 `--composer-home-selection-bg`，内面板描边 `--composer-home-panel-rim`，和助手首页一致

## 事件

`submit`、`input`、`change`、`mode-change`、`speed-change`、`plus-select`、`suggest`、`upgrade`、`credits-dismiss`

## 页面集成

首页默认展示工作助手。内置七种模式会联动提示和建议词，将 `suggestions` property 设为 `[]` 可隐藏建议词。整页示例的标题、项目数据、附件、技能和连接器由页面脚本提供。首页整体光效见 `demos/assistant-home`；组件预览页统一使用组件外观与同一 Home 渐变边框，不混入整页背景和卡片墙。

首页创意设计和深度研究的模板由页面按内置模式键 design、research 选取。封面复用灵感社区数据，切换时保留草稿，应用模板前确认替换已有输入。


## 业务宿主扩展

`toolsContent`、`metaContent`、`suggestionsContent` 通过 JS property 接收稳定的 `HTMLElement`。加号工具区替换默认内容；meta 插在首页速度和发送按钮之前（chat 为发送之前）；建议区仅 home 有效。不传则保持原行为。

React 等框架可以创建一次容器，用 portal 在容器内部渲染。不要每次更新创建新容器，也不要改写组件内部 HTML；组件只挂载容器，不读写宿主子树。模式、语言、value 更新不重建容器。宿主负责工具节点的事件、禁用与卸载。`disabled` 仍控制组件自身的按钮，不能自动禁用宿主子树。

`submitEnabled` 为可选 boolean property：省略时按文字/附件判断；false/true 接管发送可用状态，disabled 始终优先。内置编辑器统一处理 Enter；内置发送按钮仍派发 submit，由宿主完成业务校验与提交。真实积分可通过 credits-text 传入；使用自定义积分入口时设 credits-hidden。


## 项目、附件和发送状态

- `projects?: readonly { id: string; label: string; disabled?: boolean }[]`：undefined 隐藏，空列表仍有默认项目入口。`projectId: string | null` 为受控值。`projectCreateEnabled` 开启新建入口。`project-change` 的 detail 为 `{ projectId }`，`project-create` 无业务数据；组件不请求接口，也不自动写回选择。
- 菜单支持上下方向键、Home/End、Escape 回焦、外部点击关闭，滚动和窗口尺寸变化时重定位；使用 popover 顶层避免场景裁切。默认项目、空列表、新建入口跟随组件语言。
- `attachments: ComposerAttachment[]` 为受控列表，纯文本模式显示附件区；富文本模式在正文中显示附件标签。标签展示图标、文件名、上传中/失败状态和移除入口；`attachment-remove` detail `{ id }`，由宿主删除对应业务引用。
- 富文本编辑器用 `createComposerAttachment(item, options)` 获得 `{ element, update, destroy }`，与默认区共享同一渲染模板。item 支持 id/label/icon/iconColor/status/removable；options 支持 disabled/locale/removeLabel/uploadingLabel/errorLabel/title。不要每次更新重建 element。媒体或粘贴文本预览由宿主包装，组件不请求文件 URL。
- `sendState`：idle/sending/blocked；发送中显示加载图标，blocked 可用 `sendDisabledReason` 解释。两者均禁止组件按钮和公开发送方法提交。
- `requestSubmit(): boolean` 统一判断 disabled、sendState 和 submitEnabled（省略则按文字/附件判断），通过后发 submit。`handleEditorKeydown(event): boolean` 统一处理键盘提交：编辑器先处理提及候选，已消费事件、输入法选词、Shift+Enter 不发送。积分、只读权限和最终接口校验仍由宿主执行。

组件展示页与 assistant-home / conversation-detail 的共享演示脚本使用同一项目菜单和标签工厂，演示脚本只提供数据、上传示例和预览。


## 内置富文本编辑

`editor-mode="rich"` 使用组件内置 ProseMirror 编辑器；默认 plain 继续兼容原 textarea。编辑区仅提供内置 plain/rich 两种模式。rich 模式不再单独绘制附件条，附件在正文中作为独立节点。

- `mentions` 为候选数组 `{id,label,value?,group?,disabled?}`，`mention-trigger` 默认 `/`，也可设 `@`。候选支持方向键、Enter、Escape；选择派发可取消的 `mention-select`，宿主可在权限不足时阻止。资源搜索数据由宿主提供，组件通过 `mention-query` 通知当前查询。
- `editor-change` 包含 value、attachmentIds、attachments、mentionIds、selectionStart、selectionEnd。附件占位为 U+FFFC，按 attachmentIds 顺序对应；引用序列化为 @名称。不要只保存 value 而丢弃引用信息。
- `editor-ready` 后 `editor` 提供 focus、setSelectionRange、replaceValue、caretCoordinates、snapshot。`insertAttachment` 在当前选区插入，重复 ID 不重复添加。undo/redo 包含文字、附件与资源引用。宿主需要保留业务附件对象以便撤销后恢复（组件只保留展示元数据，不持久化 File）。
- 文件粘贴/拖放派发 `files-add`（files、source），不上传；普通粘贴按纯文本处理，复制标签时输出可读名称。宿主可以在 paste capture 中拦截超长文本或特殊附件。
- 输入法组合期间不发送、不重建编辑内容；语言、模式、附件状态更新保留编辑实例。disabled 同时禁止编辑、标签删除和撤销。
- 附件 preview 元数据支持 image/video/text。组件显示本地预览，URL 的创建、授权和释放仍由宿主负责。
- 组件不会保存业务草稿、请求知识库或创建会话。

资源候选支持 kind（skill/connector/file/mention）、icon（组件图标）、iconUrl、iconText、group 和 description；候选显示图标和名称，不附加类型徽标；group 仅作为分组标题，文件路径显示在右侧。菜单宽度随内容、30px 行高、蓝色选中态及 14px 资源图标与前端主干一致。`/` 恢复首页原有边界：中文或中文标点后可直接触发，网址、日期、路径和相连英文单词中的斜杠不触发。选择后即使紧邻中文，也保留独立引用节点。

`renderMentionIcon` 可接收宿主的真实资源图标渲染器，返回 `{element, destroy?}`。组件管理挂载和清理；同一候选列表中移动方向键不重建图标，避免加载闪烁。

选中的资源标签提供移除按钮（悬停/键盘聚焦显示，触屏常显）；删除后回焦并进入撤销历史，禁用状态隐藏并阻止删除。

选中的资源引用标签使用圆形图标裁切；候选菜单继续使用资源原有图标外形。

组件预览页的特性演示按单一能力拆分，由 library/composer-demos.js 独立初始化。所有附件示例使用 rich 编辑器，删除均可撤销；普通文本示例明确标注且不混入附件。参数、事件、方法分别成表，每行只展示一项。

预览页所有 Home 示例的流光边框仅在内容为空、没有附件且组件失焦时显示；聚焦、输入或添加附件后隐藏。

建议词支持字符串或 {label,value} 对象。输入为空时悬浮/键盘聚焦建议词仅改变占位文本，不写入正文；离开后恢复默认提示。点击填入 value 后聚焦内置编辑器，并将光标放到完整内容末尾（保留附件引用）。

自定义工具区示例通过 toolsContent 展示左下角菜单、连接器开启图标组和专家选择标签；这些是宿主状态，不进入正文撤销历史。技能示例使用内置富文本资源标签，删除可撤销。前端工具区业务组件不因示例变更而修改。

整页助手 demo 使用 `editor-mode="rich"`：通过原生编辑器 API 插入附件和技能，监听编辑快照同步本地数据；不要另建附件条、斜杠菜单或键盘编辑逻辑。模板先预览再做同款，覆盖正文前确认，保留文件并同步工作类型。
