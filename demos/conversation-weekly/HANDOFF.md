# 周报对话 · 交给开发

版本：0.1.0。预览：`demos/conversation-weekly/index.html`。顶部预览条不是产品界面。

## 用了哪些组件

应用壳、对话列、MoreAI 头像、思考过程、回复、提示块、操作栏、补充信息卡、错误卡、输入框。

## 状态

- 完成：思考收起前默认展开，三条步骤都已完成，下面是一页周报和提示块。
- 思考中：当前步是「按项目归类」。
- 补充信息：选择给团队还是个人，只有一个主按钮。
- 失败：`.net-wrap` / `.net-card` + `.act-primary`「重试」。
- 输入框里预填了一句，方便看发送钮的可用态。

## 假交互

发送只把句子追加到完成态里。重试、复制、重新生成、赞同都不请求模型。思考秒数是演示用的，不是产品要等待的时长。

## 开发对照

思考过程和错误卡以 chatdemo 已定稿结构为准，见 [docs/SCOPE.md](../../docs/SCOPE.md) 的「对话列」「错误卡」。输入框现网在 `src/pages/Dashboard/Conversations/ConversationDetail/components/conversation-input.tsx`。颜色用 `tokens/tokens.css` 里的语义变量，与桌面端同名。
