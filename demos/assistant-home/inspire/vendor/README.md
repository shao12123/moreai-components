# 分类栏玻璃透镜

`category-glass.js` 使用 [Liquid Glass UI Tabs](https://liquidglass.onemorethink.dev/docs/tabs) 的 [MIT 源码](https://liquidglass.onemorethink.dev/r/tabs.json)，许可见 `liquid-glass.LICENSE.txt`。

本地构建使用注册表中的 `engine.ts`、`dom-snapshot.ts` 和 `glass-lens.tsx`。保留原 WebGL2 渲染器和弹簧动画，将 React 组件的挂载逻辑改为 `attach(canvas)`，返回 `sync(slide)` 和 `dispose()`。选项选择器改为 `.mai-chip-btn`，横向溢出时允许原生滚动。使用 esbuild 0.28.2 打包为 ES2020 IIFE，导出名为 `CategoryGlass`。运行时不依赖 React 或外部 CDN。

透镜移动时将实时位置和尺寸写入分类栏的 `--lens-x`、`--lens-y`、`--lens-w`、`--lens-h`，让移动和静止状态共用 CSS 高光与阴影。
