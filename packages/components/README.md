# @moreai/ui

MOREAI Web Components（Lit 3，light DOM）。已有组件以 [catalog.md](catalog.md) 为准。

- `mai-button`：对齐本仓库 `css/base.css` 的 `.btn`。五变体、`sm`、禁用、加载。颜色只走 `tokens/tokens.css`。
- `mai-tag`：对齐本仓库 `css/base.css` 的 `.tag`。中性 / 品牌 / 成功 / 警示 / 错误。颜色只走 `tokens/tokens.css`。
- `mai-icon`：iconfont 项目 5245901。内部是 svg + use，`name` 用字形类名。更新记录见 [src/icons/CHANGELOG.md](src/icons/CHANGELOG.md)。

## 构建

```bash
pnpm install
pnpm --filter @moreai/ui build
pnpm --filter @moreai/ui test
```

产物：

- `dist/mai.esm.js` / `dist/mai.iife.js`（IIFE 会自动注册清单里的组件）
- `dist/ui.css`
- `dist/types`

不发布 npm，也不给 Electron 直接 import。静态画廊仍用 `css/`，不受这个包影响。

## 用法

```html
<link rel="stylesheet" href="../../tokens/tokens.css">
<link rel="stylesheet" href="./dist/ui.css">
<script src="./dist/mai.iife.js"></script>

<mai-button>保存</mai-button>
<mai-button variant="outline" size="sm">取消</mai-button>
<mai-button variant="danger" disabled>删除</mai-button>
<mai-button loading>保存中</mai-button>
<mai-tag>默认</mai-tag>
<mai-tag variant="brand">品牌</mai-tag>
<mai-tag variant="success">已添加</mai-tag>
<mai-tag variant="warning">待确认</mai-tag>
<mai-tag variant="error">失败</mai-tag>
<mai-icon name="sousuo" label="搜索"></mai-icon>
```

本地预览：构建后打开 `packages/components/demo.html`。

## 之后加组件

先得到人为明确授权。没授权不要加。清单见 [catalog.md](catalog.md)，规则见仓库根目录 [AGENTS.md](../../AGENTS.md)。

1. 在 `src/components/` 实现，继承 `MaiElement`，用 `@customElement('mai-xxx')` 注册
2. 在 `src/styles/ui.css` 补样式，选择器挂在组件名下，只写 `var(--…)`
3. 在 `src/register.ts` import
4. 加 `src/components/*.test.ts`
