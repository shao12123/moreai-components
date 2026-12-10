# @moreai-carry/tokens

MOREAI 设计令牌（CSS 变量）。色值只维护在仓库根目录 `tokens/tokens.css`；本包在发布时打包同一份文件。

## 安装

```bash
npm install @moreai-carry/tokens
```

## 用法

```html
<link rel="stylesheet" href="node_modules/@moreai-carry/tokens/dist/tokens.css">
```

或在打包工具里：

```js
import '@moreai-carry/tokens';
// 或
import '@moreai-carry/tokens/tokens.css';
```

深色同时作用于 `html.dark` / `html.theme-dark`。页面与组件只写 `var(--…)`，不要写死色值。
