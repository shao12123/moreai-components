用 MOREAI 组件库的「对话场景」模板做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 模板：`templates/conversation-scenario/index.html`
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/conversation.css`、`css/preview.css`
- 预览：https://shao12123.github.io/moreai-components/templates/conversation-scenario/

建议复制到 `demos/<名字>/` 后只改场景句子与状态内容。

## 我要改成

（在这里写用户那句话、思考步骤、MoreAI 回复、是否需要补充信息/失败态）

## 硬约束

1. 只改文案与场景数据；不要改 `tokens/` 与共享 `css/` 的语义。
2. 颜色、阴影、圆角只写 `var(--…)`。
3. 每一条 AI 输出上方都要有 `.avatar` 和「MoreAI」。
4. 思考过程用 `.think.paper-think` 与 `.exec.paper-exec`；错误用 `.net-card`，主按钮文案是「重试」。
5. `.kit-bar` 不是产品界面；不要私造对话结构。
