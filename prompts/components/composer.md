# 对话输入 `mai-composer`

对话输入框（首页 / 内页），不是表单 `mai-input`。

## 用法

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="packages/components/dist/ui.css">
<script src="packages/components/dist/mai.iife.js"></script>

<mai-composer variant="chat" placeholder="有什么想问的"></mai-composer>

<mai-composer
  variant="home"
  mode="工作助手"
  credits-text="还剩 90 积分"
  suggestions='["帮我写一份方案","总结这件事的要点"]'
></mai-composer>
```

## 属性

- `variant`：`home` | `chat`（默认 chat）
- `placeholder` / `value` / `disabled`
- `mode` / `speed`（home）
- `credits-text` / `credits-hidden`（home）
- `modes` / `suggestions` / `speeds`：JSON 字符串数组
- 首页建议词是胶囊按钮，文字默认 `--text-color-secondary`，悬停 `--text-color-primary`
- 首页模式选中底浅色用 `--bg-color-secondarycontainer-hover`，外壳底 `--bg-color-container`，内面板描边 `--composer-home-panel-rim`，和助手首页一致

## 事件

`submit`、`input`、`change`、`mode-change`、`speed-change`、`plus-select`、`suggest`、`upgrade`、`credits-dismiss`

## 不做

灵感发现网格、Pro 顶栏、提及编辑器、技能/工具展开面板、流式停止 / 队列。
