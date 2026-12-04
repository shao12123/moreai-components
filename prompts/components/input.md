在我的 MOREAI demo 里加入「输入 / 文本域」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`.field`、`.textarea`、`.field-label`）
- Showcase：`catalog/foundations.html#input`
- 预览：https://shao12123.github.io/moreai-components/catalog/foundations.html#input

## 落点

放在表单、对话框正文、设置编辑区、市场搜索等位置。标签用 `.field-label` 包住控件。

## 我要改成

（写清：字段名、占位、是否错误态、单行还是多行）

## 硬约束

1. 错误态用 `aria-invalid="true"`，不要另做一套描边色。
2. 聚焦色跟库走，不要换成别的品牌色。
3. 颜色只写 `var(--…)`；不要改 `tokens/` 语义。
4. 不要私造输入框样式。
