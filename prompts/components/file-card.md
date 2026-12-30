在我的 MOREAI demo 里加入「文件卡」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-file-card`
- Showcase：`library/file-card.html`
- 预览：https://shao12123.github.io/moreai-components/library/file-card.html
- 类型 icon：`assets/file-type/{md|docx|pdf|png|xlsx|pptx}.svg`

## 落点

对话回复下方的产物卡，或输入区附件条（`variant="attach"`）。

## 我要改成

（写清：文件名、副文案、类型、是否选中、是否 attach）

## 硬约束

1. 用 `mai-file-card`，附件用 variant="attach" 并按 type 自动匹配规范色图标。产物卡类型色靠 `type`，glyph 用 `icon-src` 指到 `assets/file-type/*.svg`。
2. 下载/关闭不要用 `.btn` 文案；组件内已是 `mai-icon`。
3. 颜色只写 `var(--…)`；不要另抄一份 `file-card` 样式。
4. 监听 `activate` / `download` / `remove`；不要在本标签扩进度条或多文件组。
