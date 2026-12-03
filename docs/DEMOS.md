# 搭一个 demo

新页面放在 `demos/<名字>/`，只改文案和场景数据。不要改 `tokens/tokens.css`，不要改 `css/`。

## 选哪份模板

| 要做的页面 | 复制 |
|---|---|
| 左侧导航里的一块新内容，还没有现成骨架 | `templates/blank-product-page` |
| 对话里的一条场景 | `templates/conversation-scenario` |
| 设置里的一个区块，或市场卡片 | `templates/settings-block` |

复制后把标题、导航选中项、主区文案改成你的需求。状态切换按钮已经接好：有数据、空、加载、失败。对话模板另有思考中、补充信息、失败重试。

## 规则

- 颜色只写 `var(--…)`。缺的颜色先补进 `tokens/tokens.css`，不要在 demo 里写死。
- 先用模板里的骨架，再填内容。不要新写一套页面框架。
- 思考过程继续用 `.think` / `.exec.paper-exec`。错误继续用 `.net-card`，按钮写「重试」。
- 每一条 AI 输出上方都要有 MoreAI 头像和名称。
- 库里没有的零件：停下来，按 [GOVERNANCE.md](../GOVERNANCE.md) 加进组件库，不要在 demo 里私造。
- 交给开发时写一份 `HANDOFF.md`，格式见 [HANDOFF.md](HANDOFF.md)。

## 本地预览

在仓库根目录执行：

```bash
python3 -m http.server 8765
```

浏览器打开对应的 `index.html`。深色用预览条上的按钮，和产品的 `html.dark` 是同一套 token。
