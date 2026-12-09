在我的 MOREAI demo 里加入「工作台分栏」（对话列 + 产物列）。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/chat-stage.css`（勿并进 `shell.css`；含 `.chat-head` / `.chat-open-panel` / `.img-preview-bar` 等 chrome）
- 脚本：`js/chat-stage.js` → `MoreAIChatStage.mount` / `setOpen` / `setPanelWidth`
- Showcase：`library/chat-stage.html`
- 成品场景：`demos/conversation-detail/`（文件卡零件见 `library/file-card.html`）
- 预览：https://shao12123.github.io/moreai-components/library/chat-stage.html

## 落点

挂在应用壳**主区槽位**（`.chat-workspace`）里，不是外壳第三栏：

```
.app
  .sidebar[data-sidebar]
  .chat-workspace
    .chat-stage[data-chat-stage]
      .chat-stage-split[data-stage-split][data-open="false|true"]
        .main.chat-main.chat-pane-card
          .chat-head
            button.chat-open-panel[data-open-stage]     ← 打开
        aside.img-preview.chat-stage-panel[data-stage-panel]
          .img-preview-bar
            .img-preview-tab > .img-preview-close[data-stage-close]   ← X
            .img-preview-tools > .img-preview-tool[data-stage-close]  ← 收起
          .img-preview-body
        .chat-stage-handle
```

打开 / 关闭入口都必须是线上同款 icon，禁止 `.btn` 文案「打开产物列」或「关闭」。

```js
MoreAIChatStage.mount(document.querySelector("[data-chat-stage]"));
```

尺度：默认约 15:32，右栏 ≥340，缝 8px；会话锁宽 340 / 480。

## 我要改成

（写清：默认开还是关产物列；产物列里放文件卡 / 预览 / 其它）

## 硬约束

1. 不要把产物列提升为与侧栏同级的全局壳零件。
2. 不要在「应用壳」示意里画成三格线框。
3. 开合与拖缝用共用脚本，不要私造另一套比例。
4. 打开用 `.chat-open-panel`；关闭用 `.img-preview-close` / 收起 `.img-preview-tool`，不要文字按钮。
5. 颜色只写 `var(--…)`（拖缝蓝线 `#3370ff` 为成品字面量，不要扩散到壳）。
