在我的 MOREAI demo 里加入「输入 / 文本域」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`.field`、`.textarea`、`.field-label`；单行校验用 `aria-invalid` 或 `data-status="error|success|warning"`；多行仅 `aria-invalid`）
- Showcase：`library/input.html`
- 预览：https://shao12123.github.io/moreai-components/library/input.html
- 线上映射：`.field` ↔ `Input`（含 data-status）；`.textarea` ↔ `Textarea`（仅 invalid）

## 落点

放在表单、对话框正文、设置编辑区、市场搜索等位置。标签用 `.field-label` 包住控件。

## 我要改成

（写清：字段名、占位、是否错误/成功/警示、单行还是多行）

## 硬约束

1. 错误态用 `aria-invalid="true"` 或单行 `data-status="error"`，不要另做一套描边色。
2. 成功 / 警示只给单行 `.field` 用 `data-status`；不要给 `.textarea` 加 status。
3. 聚焦色跟库走，不要换成别的品牌色。
4. 颜色只写 `var(--…)`；不要改 `tokens/` 语义。
5. 不要私造输入框样式，不要加前缀后缀 / 密码壳 / Select / `mai-input`。
