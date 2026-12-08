# MOREAI 组件库

给在这个仓库里改代码的 AGENT。静态画廊还在，不要删 `catalog/`、`templates/`、`demos/`、`css/`、`tokens/` 里已有内容。Web Components 是后加的，不发布 npm。

## 现状

公共组件目前只有按钮 `mai-button`。清单以 [packages/components/catalog.md](packages/components/catalog.md) 为准。没列在清单里的，就还没有。

## 目录

- `packages/components/`：组件库源码，包名 `@moreai/ui`。组件在 `src/components/`，样式在 `src/styles/ui.css`，入口 `src/register.ts`。组件清单是 `catalog.md`。
- `packages/tokens/`：包名 `@moreai/tokens`。只再导出根目录 `tokens/tokens.css`，不在这里写新色值。
- `library/`：组件库展示页。概览 `library/index.html`，每个组件单独一页。
- `tokens/tokens.css`：颜色、字阶、间距、圆角的唯一来源。
- `css/`：静态画廊仍在用的零件样式。组件库样式选择器挂在 `mai-*` 下，不要和 `.btn` 互相覆盖。
- `catalog/`、`templates/`、`demos/`：画廊页、模板、成品。产品区能用组件库时就用，不要再手写一套。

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

展示页依赖 `packages/components/dist/`。没构建过，按钮不会注册，样式也不会上来。

## 展示页

顶栏「组件库」进 `library/index.html`。每个组件一页，至少这四段，顺序固定：

1. **标题**：组件名，以及它是做什么的。
2. **特性演示**：把变体、状态、交互分开演。不要只放一张静态图。
3. **用法**：可复制的标记示例。用法是倒数第二节，不要放在标题下面。
4. **规格**：放在最后。列出这个组件实际用到的 token，四列：`token`、名称、默认值、深色值。深色解析结果和默认一样时，深色列写「默认」，不要把同一个值再抄一遍。

规格表用 `library/spec.js` 从 `tokens/tokens.css` 读默认和深色，不要把色值写进 HTML 或 CSS。章节之间用已有的 `library.css` 分隔，不要让标题贴住上一节的结尾。

## 画廊和模板

做 `catalog/`、`templates/`、`demos/` 里的产品页时，清单里已有的零件用组件库，不要用 `.btn` 再做一颗按钮。引用：

```html
<link rel="stylesheet" href="…/tokens/tokens.css">
<link rel="stylesheet" href="…/packages/components/dist/ui.css">
<script src="…/packages/components/dist/mai.iife.js"></script>
```

`.kit-bar` 是预览条，不是产品组件。没有人点名要换，就留着。

## 不要私造公共组件

缺输入框、对话框、导航项，不代表可以加 `mai-input`、`mai-dialog`、`mai-nav-item`。公共组件必须先问，得到人为明确授权之后才能做。授权之前：

- 不要新建 `mai-*` 文件，不要改 `register.ts` 去注册新标签
- 不要补展示页、测试、样式来「先把组件做出来」
- 不要从静态 `css/` 里挑一个零件，推测它应该进组件库

得到授权之后，再实现、补测试、加展示页，并更新 `packages/components/catalog.md`。清单和代码不一致时，以人刚刚说的授权为准，然后把清单改到一致。
