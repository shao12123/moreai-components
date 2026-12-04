在我的 MOREAI demo 里加入「提示块 / 补充信息卡」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/conversation.css`（`.tip`、`.ask-card`、`.choice`、`.ask-options`）
- Showcase：`catalog/shell-conversation.html`
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-conversation.html

## 落点

都挂在**同一条 AI 回复下面**（头像 + MoreAI、思考/正文之后）：

- `.tip`：补充说明，不可选
- `.ask-card`：需要用户单选确认后再继续

## 我要改成

（写清：用 tip 还是 ask；文案与选项）

## 硬约束

1. 一条回复不要两个 `.tip`。
2. 失败不要用提示块表达——用错误卡 `.net-card`。
3. Ask 选项用 `.choice`；选中 `.is-on`。
4. 颜色只写 `var(--…)`。
