在我的 MOREAI demo 里加入「对话列」结构。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/conversation.css`（依赖 `tokens/tokens.css`、`css/base.css`、`css/shell.css`）
- Showcase：`catalog/shell-conversation.html`
- 模板：`templates/conversation-scenario/index.html`
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-conversation.html

## 落点

对话列放在应用壳的 `.main` 里：

```
.app > .main > .conversation
  .messages-inner
    .user-msg
    （AI 一条）
      .avatar + 「MoreAI」
      .think.paper-think
      .exec.paper-exec
      .ai-reply
      .msg-actions
      可选 .tip / .ask-card / .net-card
  .composer
```

## 我要改成

（写清：用户话、思考步骤、回复文案、要不要提示/追问/失败态）

## 硬约束

1. 每一条 AI 输出上方都要有 `.avatar` 和「MoreAI」。
2. 思考只用 `.think.paper-think` / `.exec.paper-exec`，不要另画。
3. 错误用 `.net-card`（见错误卡 Prompt），不要用描边「重新生成」冒充失败。
4. 颜色只写 `var(--…)`；不要私造对话结构。
