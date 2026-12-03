# MOREAI 组件库

给不依赖设计出稿的同学用。按模板搭出和桌面端同一套 token 的 demo，把页面链接和 `HANDOFF.md` 交给开发，在 `moreai-electron` 里实现。

当前版本见 `version.json`（0.1.0）。

## 十分钟起一个 demo

1. 克隆这个仓库。
2. 在根目录执行 `python3 -m http.server 8765`，打开 [目录](index.html) 看颜色、基础组件和三条骨架。
3. 按要做的页面复制模板：
   - 普通产品页：`templates/blank-product-page`
   - 对话场景：`templates/conversation-scenario`
   - 设置或市场：`templates/settings-block`
4. 放到 `demos/<名字>/`，只改标题、文案和状态里的句子。不要改 `tokens/` 和 `css/`。
5. 写一份 `demos/<名字>/HANDOFF.md`（格式见 [docs/HANDOFF.md](docs/HANDOFF.md)），把预览链接发给开发。

细则在 [docs/DEMOS.md](docs/DEMOS.md)。第一期有哪些组件、明确不做什么，在 [docs/SCOPE.md](docs/SCOPE.md)。

## 目录

- `tokens/tokens.css`：唯一颜色和字阶来源，对齐桌面端现网语义变量。
- `css/`：按钮、输入、对话框、应用壳、对话列、设置 / 市场。
- `catalog/`：可打开的预览。
- `templates/`：复制即用的页面。
- `demos/settings-model`、`demos/conversation-weekly`：两个示例。

深色预览给 `html` 加上 `theme-dark`（预览条上的按钮会同时加上产品用的 `dark`）。两套选择器的色值相同。

## 不要做的事

页面里不要写死色值。思考过程不要另画。错误不要做成描边「重新生成」。缺组件时按 [GOVERNANCE.md](GOVERNANCE.md) 加进库，不要在 demo 里私造。

检查：

```bash
node scripts/check-colors.mjs
```
