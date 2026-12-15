在我的 MOREAI demo 里加入「对话列」结构。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/conversation.css`（依赖 `tokens/tokens.css`、`css/base.css`、`css/shell.css`）；另挂 `css/ai-face.css`、`css/thinking.css`、`css/file-card.css`
- 脚本：`js/ai-face.js`、`js/thinking.js`、`js/file-card.js`、`js/composer-plus.js`
- Showcase：`library/conversation.html`
- 模板：`templates/conversation-scenario/index.html`
- 成品整页：`demos/conversation-detail/`
- 预览：https://shao12123.github.io/moreai-components/library/conversation.html

## 落点

对话列落在应用壳主区里。助理首页可用 `.main`；对话内页用 `.chat-workspace`（右侧产物列见 `prompts/components/chat-stage.md`）：

```
.app > .main | .chat-workspace > … > .conversation
  .user-turn > .user-msg + .user-meta
  .think.paper-think[data-think]          ← 见 thinking.md
  .assistant-turn
    .ai-reply
    .file-card[data-file-card]            ← 见 file-card.md
    .turn-actions
  mai-composer[variant=chat]（或过渡期 .composer.composer-figma）
    .composer-plus-wrap[data-composer-plus]
    .composer-send
```

每一条 AI 输出上方要有动态 `.ai-face` +「MoreAI」。输入框用 figma composer；加号菜单含上传 / 知识库等二级面板。

## 我要改成

（写清：用户话、思考步骤、回复文案、文件卡、要不要提示/追问/失败态）

## 硬约束

1. 每一条 AI 输出上方都要有动态 `.ai-face` 和「MoreAI」。
2. 思考挂共用 Thinking 零件（`.think.paper-think` 步骤线）；产品不要用 `.exec-list` / `.exec-dot`。
3. 文件卡挂共用 File card；错误用 `.net-wrap` / `.net-card` + `.act-primary`「重试」。
4. 颜色只写 `var(--…)`；不要私造对话结构或另写一套加号菜单。
