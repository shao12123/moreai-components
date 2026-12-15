在我的 MOREAI demo 里加入「按钮」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/base.css`（`.btn` 变体：primary / secondary / outline / ghost / danger / brand-outline / danger-outline / link / danger-ghost；尺寸：默认 md、`.btn-sm` / `.btn-lg` / `.btn-icon`；加载：`aria-busy` + 左侧 `.spinner` 并排文案）
- Web Component：`mai-button`（`variant` / `size` / `round` / `loading` / `disabled` / `type`；默认 slot 可放图标；`size="icon"` + `round` 为正圆描边 36/12.6）
- Showcase：`library/button.html`
- 预览：https://shao12123.github.io/moreai-components/library/button.html
- 线上映射：`primary`↔`default`，`danger`↔`destructive`，`danger-outline`↔`destructive-outline`，`danger-ghost`↔`destructive-ghost`

## 落点

可放在主区卡片操作、对话框页脚、设置行右侧、消息操作栏等**已有结构内部**。不要为了放按钮再包一层无意义的卡片。

## 我要改成

（写清：几个按钮、主/次分别是什么文案、放在页面哪一块）

## 硬约束

1. 一张卡 / 一个操作区最多一个主按钮（`.btn-primary` / `variant="primary"`）。
2. 危险操作用 `.btn-danger` / `danger*`，不要用品牌色冒充危险。
3. 不要自造圆角、高度或写死色值；只用 `var(--…)`。
4. 缺变体先停，按 `GOVERNANCE.md` / `docs/SCOPE.md`；正圆描边 icon 用 `size="icon" round`，不要私造胶囊 pill 文案钮。
