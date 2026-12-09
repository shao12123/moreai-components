在我的 MOREAI demo 里加入「错误卡」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/error-card.css`（也可经 `css/conversation.css` `@import`）
- 脚本：`js/error-card.js`（`MoreAIErrorCard.mount` / `mountAll`：× 关卡、`.recovered` 约 1s 收起）
- 标本：`library/error.html`
- 完整场景预览：https://shao12123.github.io/chatdemo/%E7%94%9F%E6%88%90%E5%BC%82%E5%B8%B8%E4%B8%8E%E6%81%A2%E5%A4%8D.html

## 落点

放在**该条 AI 输出下方**（头像 + MoreAI 之后），作为失败 / 重连 / 已恢复态，不要替代整页报错屏。

```
（AI 一条）
  .avatar + MoreAI
  .net-wrap
    .net-card.failed | .recovered
      .net-main（.msg-tone icon + 文案）
      .net-actions（.act-primary「重试」+ .net-x）
    可选 .net-status
```

用户停止 / 达上限**不用**错误卡：用 `.msg-notice` + `.act-primary`「继续生成」。

## 我要改成

（写清：失败原因文案；重试后期望回到哪一态）

## 硬约束

1. 主按钮文案必须是「重试」；用 `.act-primary`，不要用描边 `.btn`。
2. 禁止白底描边「重新生成」或红边失败框冒充错误卡。
3. 操作栏里的「重新生成」是另一套，不能拿来替代 `.net-card`。
4. × 只关卡片，关闭后不留重试入口。
5. 颜色只写 `var(--…)`。
