用 MOREAI 组件库的「设置区块」模板做我的 demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 模板：`templates/settings-block/index.html`
- 共享依赖（不要改语义）：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`css/settings.css`、`css/preview.css`
- 预览：https://shao12123.github.io/moreai-components/templates/settings-block/

建议复制到 `demos/<名字>/` 后只改区块标题与条目。

## 我要改成

（在这里写设置区块名称、条目、空/加载/失败是否要演示）

## 硬约束

1. 只改文案与场景数据；不要改 `tokens/` 与共享 `css/` 的语义。
2. 颜色、阴影、圆角只写 `var(--…)`。
3. 一次只做一个设置区块，不要塞整棵设置树。
4. 保持 `.settings` / `.panel` / `.setting-row` 结构。
5. `.kit-bar` 不是产品界面；库外零件不要私造。
