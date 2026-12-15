# 组件怎么加

新组件要同时满足两件事：桌面端现网已经有，并且至少两个 demo 会用到。只为一个稿子服务的零件，留在那个 demo 里，不进库。

公共 `mai-*` 必须先得到人为明确授权（例如「开发 MAI[名字]」）；授权前不要新建标签、改 `register.ts`、或补展示页「先做出来」。把已有静态零件收成 Web Component 时，展柜样板是 [library/button.html](library/button.html)，流程与防错检查单见 [docs/MAI-MIGRATION.md](docs/MAI-MIGRATION.md)。

步骤：

1. 对照现网页面和 `tokens/tokens.css`。能用现有语义色就不要新加色值。
2. 在 `catalog/` 补一节 showcase，写清状态：默认、悬停、禁用、加载、空、失败里哪些适用。
3. 更新 [docs/SCOPE.md](docs/SCOPE.md) 的名单、现网文件、禁止项。
4. 对话里的思考、错误卡、输入框仍以 chatdemo 规范为准；应用壳、按钮、设置和市场以本库为准。两处不要各维护一套颜色。
5. 发一个小版本：改 `version.json`，打 tag。已经交给开发的 demo 锁定原来的 tag。

不要把 Office、PPT、会议、画布整页搬进第一期名单。那些不在 [docs/SCOPE.md](docs/SCOPE.md) 的「明确不做」解除之前，showcase 也不收。
