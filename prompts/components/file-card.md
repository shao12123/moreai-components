在我的 MOREAI demo 里加入「文件卡」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/file-card.css`
- 脚本：`js/file-card.js` → `MoreAIFileCard.mount` / `setSelected`
- Showcase：`library/file-card.html`
- 设计：Figma MoreAI 典型场景 FileArtifact（状态 + 类型 icon）
- 预览：https://shao12123.github.io/moreai-components/library/file-card.html

## 落点

对话产物卡或输入区附件：

```
.file-card[data-file-card][.is-selected|.is-disabled]
  .file-card-icon.file-card-icon-* > img[src=assets/file-type/{md|docx|pdf|png|xlsx|pptx}.svg]
  .file-card-copy > strong + small
  .file-card-rail > button.file-card-dl[data-file-download]

.file-card.file-card--attach → button.file-card-remove[data-file-remove]
```

```js
MoreAIFileCard.mount(card, { onActivate: function (c) { /* 打开产物列等 */ } });
```

## 我要改成

（写清：文件名、副文案、类型、要不要选中同步舞台 / attach 可移除）

## 硬约束

1. 下载 / 关闭用 icon，不要 `.btn` 文案冒充。
2. 类型色用 `.file-card-icon-*`，不要另造一套。
3. 共用 `css/file-card.css`，对话内页不要再抄一份。
