用 MOREAI 组件库的「助理 chat 首页」做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 页面目录：`demos/assistant-home/`（`index.html`、`page.css`、`assets/`）
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/preview.css`
- 预览：https://shao12123.github.io/moreai-components/demos/assistant-home/

若本地已有该仓库，直接读上述路径；否则先 clone 再读。

## 我要改成

（在这里写你的产品场景、文案、要保留/去掉的模块）

## 硬约束

1. 只改标题、文案、场景数据和本页私有资源；不要改 `tokens/` 与共享 `css/` 的语义色、字阶、投影。
2. 颜色、阴影、圆角只写 `var(--…)`，禁止写死色值。
3. 保持应用壳：`.app` > `.sidebar` + `.main`；侧栏展开 210 / 收起 50。
4. `.kit-bar` 是组件库预览条，不是产品界面；做产品 demo 时可去掉。
5. 库里没有的零件不要私造；缺组件先停，不要在本页发明新体系。
