在我的 MOREAI demo 里加入「思考过程」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/thinking.css`
- 脚本：`js/thinking.js` → `MoreAIThinking.mount` / `mountAll`
- Showcase：`library/thinking.html`（各态切片）
- 完整流程预览（真源）：https://shao12123.github.io/chatdemo/Thinking%E5%9C%BA%E6%99%AF.html
- 库预览：https://shao12123.github.io/moreai-components/library/thinking.html

## 落点

由对话列挂载，不要另画一套列表：

```
.think.paper-think[data-think][.open|.is-waiting|.done]
  .think-row → .ai-face + .think-name
  <!-- 进行中 -->
  .think-clock-row > .think-clock（思考中 N秒）
  button.think-stage-head[data-think-toggle] > .think-stage-title.think-shine-ink + chev
  <!-- 完成 / 异常收口同一头 -->
  button.think-done-head[data-think-toggle] > .think-clock（已完成 用时…）+ chev
  .think-body > ul.think-steps > li.think-step[data-s=done|run|fail]
    .think-step-ico 内三层 .think-step-layer.is-run|.is-done|.is-fail
    可选 .think-thumbs-wrap + .is-progress / .is-failed
```

```js
MoreAIThinking.mountAll(document);
```

## 我要改成

（写清：等待 / 进行中 / 完成 / 异常；步骤文案；要不要生图缩略图）

## 硬约束

1. 产品思考用步骤线，不要用 `.exec-list` / `.exec-dot`。
2. 进行中用灰弧 `.think-step-spin` + 标题扫光；不要自造蓝圈。
3. 异常结束仍用「已完成 用时…」+ 步骤 `fail` 红叉；不要红字 Stopped 头。
4. 完整多场景时序看 Thinking 场景页，不要用对话内页代替。
5. 样式走共用 `css/thinking.css`，不要只写在某个 demo 的 `page.css`。
