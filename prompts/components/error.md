在我的 MOREAI demo 里加入「错误卡」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- Web Component：`mai-error-card`
- Showcase：`library/error.html`
- 预览：https://shao12123.github.io/moreai-components/library/error.html
- 完整场景：https://shao12123.github.io/chatdemo/%E7%94%9F%E6%88%90%E5%BC%82%E5%B8%B8%E4%B8%8E%E6%81%A2%E5%A4%8D.html

## 落点

放在**该条 AI 输出下方**（头像 + MoreAI 之后），作为失败 / 重连 / 已恢复态，不要替代整页报错屏。

```
（AI 一条）
  mai-avatar + MoreAI
  mai-error-card[state=failed|reconnecting|recovered]
```

用户停止 / 达上限**不用**错误卡：用 `.msg-notice` + `.act-primary`「继续生成」（不在本组件内）。

## 我要改成

（写清：失败原因文案；重试后期望回到哪一态）

## 硬约束

1. 用 `mai-error-card`；三态用 `state`，不要拆成多个标签。
2. 主按钮文案必须是「重试」（`retry-label`）；组件内已是 `.act-primary`，不要换成描边 `.btn` / `mai-button`。
3. 禁止白底描边「重新生成」或红边失败框冒充错误卡。
4. 操作栏里的「重新生成」是另一套，不能拿来替代本组件。
5. × / recovered 自动收起走 `dismiss`；关闭后不留重试入口。
6. 颜色只写 `var(--…)`。
