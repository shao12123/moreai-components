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
- `modes` / `suggestions` / `speeds`：`string[]`，仅用 JS property 传数组（如 `composer.suggestions = ['帮我写一份方案']`），不接受 HTML attribute 的 JSON 字符串；省略用内置默认，`suggestions = []` 隐藏建议词
- 首页建议词是胶囊按钮，文字默认 `--text-color-secondary`，悬停 `--text-color-primary`
- 首页模式选中底浅色用 `--bg-color-secondarycontainer-hover`，外壳使用半透明玻璃，项目选中底用 `--composer-home-selection-bg`，内面板描边 `--composer-home-panel-rim`，和助手首页一致

## 事件

`submit`、`input`、`change`、`mode-change`、`speed-change`、`plus-select`、`suggest`、`upgrade`、`credits-dismiss`

## 页面集成

首页默认展示工作助手。内置七种模式会联动提示和建议词，将 `suggestions` property 设为 `[]` 可隐藏建议词。标题、项目、附件、技能和连接器由共用的页面脚本管理。玻璃和边缘动效的挂载方式见 `library/composer.html`。

首页创意设计和深度研究的模板由页面按内置模式键 design、research 选取。封面复用灵感社区数据，切换时保留草稿，应用模板前确认替换已有输入。
