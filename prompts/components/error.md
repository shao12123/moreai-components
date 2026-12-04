在我的 MOREAI demo 里加入「错误卡」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/conversation.css`（`.net-card`、`.net-x`）
- 结构参考：`catalog/shell-conversation.html`、`templates/conversation-scenario/index.html` 的失败态
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-conversation.html

## 落点

放在**该条 AI 输出下方**（头像 + MoreAI 之后），作为失败态，不要替代整页报错屏。

```
（AI 一条）
  .avatar + MoreAI
  .net-card
    .net-x
    说明文案
    主按钮「重试」
```

## 我要改成

（写清：失败原因文案；重试后期望回到哪一态）

## 硬约束

1. 主按钮文案必须是「重试」。
2. 禁止白底描边「重新生成」或红边失败框冒充错误卡。
3. 操作栏里的「重新生成」是另一套，不能拿来替代 `.net-card`。
4. 颜色只写 `var(--…)`。
