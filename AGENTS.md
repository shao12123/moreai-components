# MOREAI 组件库

组件库 npm 包：`@moreai-carry/ui`、`@moreai-carry/tokens`（发布账号 scope；`@moreai` 组织已被占用）。

## 现状

公共组件以 [packages/components/catalog.md](packages/components/catalog.md) 为准。没列在清单里的，就还没有。

## 目录

- `packages/components/`：组件库源码，包名 `@moreai-carry/ui`。组件在 `src/components/`，样式在 `src/styles/ui.css`，入口 `src/register.ts`。组件清单是 `catalog.md`。
- `packages/tokens/`：包名 `@moreai-carry/tokens`。只再导出根目录 `tokens/tokens.css`，不在这里写新色值。
- `library/`：组件预览页（一页一组件）。从 `catalog/components.html` 点「打开预览」进入；概览 `library/index.html`。
- `tokens/tokens.css`：颜色、字阶、间距、圆角的唯一来源。
- `css/`：静态画廊仍在用的零件样式。组件库样式选择器挂在 `mai-*` 下，不要和 `.btn` 互相覆盖。
- `catalog/`、`templates/`、`demos/`：画廊页、模板、成品。产品区能用组件库时就用，不要再手写一套。
- `partials/`：跨页复用的 HTML 片段（当前试点：`toolbar.html`）。`library` 集成标本与 `demos` 整页用 `data-partial` + [`js/partials.js`](js/partials.js) 加载，不要再各抄一份 DOM。
- `js/partial-sources.js`：由 [`scripts/sync-partial-sources.py`](scripts/sync-partial-sources.py) 从 `partials/` 生成，供 `file://` 打开时注入（不依赖 `fetch`）。

## 共享片段

- 集成级标本（如工具栏「整栏」）与成品整页必须挂同一 `partials/*.html`，通过 `<div data-partial="name" data-partial-state="expanded|collapsed">` 引入。
- `library` 里原子演示（单行 `.nav-item`、单独分组）可保留本地 HTML，不强制进 partial。
- 改完 `partials/` 后必须跑 `python3 scripts/sync-partial-sources.py`，再提交生成的 `js/partial-sources.js`。`file://` 预览依赖这份产物；HTTP 下 `partials.js` 仍可 fallback `fetch`。
- 脚本顺序：`partial-sources.js` → `partials.js` → `sidebar.js`（或其它 init）。有未展开的 `data-partial` 时，`sidebar.js` 会跳过自动 boot，由 partials 插入后再 `MoreAISidebar.init`。

## 技术栈

- pnpm workspace（`pnpm@10.34.5`，Node `>=20.19.0`）
- Lit 3，light DOM，自定义元素前缀 `mai-`
- TypeScript
- Vite 打 ESM（`dist/mai.esm.js`）和 IIFE（`dist/mai.iife.js`，全局名 `MoreAI`）
- vitest + happy-dom
- 样式随 `dist/ui.css` 发布，只写 `var(--…)`，不写色值

```bash
pnpm install
pnpm build
pnpm test
```

展示页依赖 `packages/components/dist/`。没构建过，自定义元素不会注册，样式也不会上来。

## 发布（npm）

- 发布 `@moreai-carry/ui`、`@moreai-carry/tokens` 前必须拿到人的明确授权，**代理不得自行发布**：不 `npm publish`、不改版本号后顺手发布、不推 `ui-v*` 之类的版本标签、不手动触发发布工作流。
- 授权前只做这些：改代码、`pnpm build`、`pnpm test`，然后在交付里写清准备发布的包名、目标版本、改动摘要和需要人工确认的点。
- 发布由人执行；`npm publish --dry-run` 这类不产生发布副作用的校验可以先跑。应用侧要用的新能力，先等人发布再切依赖。

## 展示页

顶栏「组件」进画廊；预览落点是 `library/<name>.html`（也可从概览 `library/index.html` 进）。每个组件一页，至少这五段，顺序固定：

1. **标题**：组件名，以及它是做什么的。
2. **特性演示**：把变体、状态、交互分开演。不要只放一张静态图；必须可点可用，不是线框。所有 demo 都放在这一节，其他地方不放可交互演示。
3. **用法**：可复制的标记示例。用法放在特性演示之后、规格之前，不要放在标题下面。
4. **规格**：放在用法之后、参数与事件之前。列出这个组件实际用到的 token，四列：`token`、名称、默认值、深色值。深色解析结果和默认一样时，深色列写「默认」，不要把同一个值再抄一遍。
5. **参数与事件**：放在页面最后，只写文档，不放 demo。用表格列出组件的属性（类型、默认值、说明）、嵌套数据写法（如步骤的缩略图）和事件（类型、detail、说明）。这是开发查接口用的说明，不承担 UI 效果验证。

规格表用 `library/spec.js` 从 `tokens/tokens.css` 读默认和深色，不要把色值写进 HTML 或 CSS。章节之间用已有的 `library.css` 分隔，不要让标题贴住上一节的结尾。

## 多语言规范

展示页（`library/` 各组件页）必须支持中英切换：
1. 组件库展示页统一通过 `data-locale="zh-CN"` / `data-locale="en-US"` + `MoreAI.setLocale` 切换语言。
2. 特性演示 demo 文案（`data-i18n="" data-i18n-en="..."`）归属展示页/页面。
3. 组件内写死的多语言配置（组件内部词条、locale 默认值、JS 硬编码）放到组件库。

### 完整度与整页绑定（默认）

建/改组件时默认满足（详见 `.cursor/rules/moreai-component-complete.mdc`），用户不必每次再强调：

- **完整**：共用 `css/` + `js/`（或 `partials/`）+ 可交互标本 + 用法 + 规格 + 参数与事件 + SCOPE/prompt；入口 chrome 用线上同款 icon/class，禁止文字钮冒充。
- **可搬运**：按用法链上共用资源后，拷进任意页面应能独立跑，不依赖某 demo 页内私货半套。
- **与整页**：`library` 定义实现，`demos` 挂同一套；禁止整页再抄一份样式/脚本/HTML。收工前对照成品扫开合等入口。

## 画廊和模板

做 `catalog/`、`templates/`、`demos/` 里的产品页时，先查 [packages/components/catalog.md](packages/components/catalog.md)。清单里已有的零件用组件库，不要用 `css/` 里的静态样式再做一套。引用：

```html
<link rel="stylesheet" href="…/tokens/tokens.css">
<link rel="stylesheet" href="…/packages/components/dist/ui.css">
<script src="…/packages/components/dist/mai.iife.js"></script>
```

`.kit-bar` 是预览条，不是产品组件。没有人点名要换，就留着。

## 不要私造公共组件

页面上缺某个零件，不代表可以补一个公共组件。公共组件必须先问，得到人为明确授权之后才能做（授权句例如「开发 MAI[名字]」）。授权之前：

- 不要新建 `mai-*` 文件，不要改 `register.ts` 去注册新标签
- 不要补展示页、测试、样式来「先把组件做出来」
- 不要从静态 `css/` 里挑一个零件，推测它应该进组件库

得到授权之后，再实现、补测试、加展示页，并更新 `packages/components/catalog.md`。清单和代码不一致时，以人刚刚说的授权为准，然后把清单改到一致。展柜样板是 [library/button.html](library/button.html)；静态零件收成 `mai-*` 的流程与反例见 [docs/MAI-MIGRATION.md](docs/MAI-MIGRATION.md)。
