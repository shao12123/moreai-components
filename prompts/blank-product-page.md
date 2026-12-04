用 MOREAI 组件库的「空白产品页」模板做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 模板：`templates/blank-product-page/index.html`
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/settings.css`、`css/preview.css`
- 预览：https://shao12123.github.io/moreai-components/templates/blank-product-page/

建议复制到本地项目的 `demos/<名字>/`，或直接在 Agent 工作区基于该模板新建页面。

## 我要改成

（在这里写页面标题、给谁用、主区内容和主/次按钮）

## 硬约束

1. 只改文案与场景；不要改 `tokens/` 与共享 `css/` 的语义。
2. 颜色、阴影、圆角只写 `var(--…)`。
3. 保持应用壳：`.app` > `.sidebar` + `.main`；侧栏展开 210 / 收起 50。
4. 需要对话或设置列表时，改用对应模板，不要在本页重做骨架。
5. `.kit-bar` 不是产品界面；库外零件不要私造。
