用 MOREAI 组件库的「助理 chat 首页」做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 页面目录：`demos/assistant-home/`（`index.html`、`page.css`、`assets/`、`css/`、`js/`、`tokens/`、`inspire/`）
- 页面自带样式和脚本，改这一页时不要改仓库根目录的 `tokens/` 与共享 `css/`
- 预览：https://shao12123.github.io/moreai-components/demos/assistant-home/

若本地已有该仓库，直接读上述路径；否则先 clone 再读。

## 我要改成

（在这里写你的产品场景、文案、要保留/去掉的模块）

## 硬约束

1. 只改标题、文案、场景数据和本页私有资源；不要改 `tokens/` 与共享 `css/` 的语义色、字阶、投影。
2. 颜色、阴影、圆角只写 `var(--…)`，禁止写死色值。
3. 保持应用壳：`.app` > `.sidebar` + `.main` > `.home`；侧栏展开 210 / 收起 64；折叠与个人中心见 `prompts/components/sidebar.md`。主区画布用助理首页落地洗光（顶满、无 Workbench 8px 缝）；不要套对话内页浮层卡。双态规则见 `prompts/components/shell.md`。
4. 成品页不要加 `.kit-bar`（那是组件库预览条，不是产品界面）。
5. 库里没有的零件不要私造；缺组件先停，不要在本页发明新体系。
