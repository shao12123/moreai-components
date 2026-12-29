import { defineConfig } from 'vite';

/**
 * 按需加载用的 ESM 产物：每个组件一个入口。
 *
 * - 只打 es，不碰 iife（iife 仍由 vite.config.ts 出单文件）。
 * - 不 external lit：rollup 会把共享依赖抽成 `dist/chunks/*.js`，
 *   入口之间用相对路径引用，页面直接 <script type="module"> 即可，
 *   不依赖 importmap，也不会每个组件各带一份 lit。
 * - 主构建先跑并清空 dist，这里 emptyOutDir 关掉，只为往里补文件。
 * - 组件样式仍共用整份 ui.css，按需加载只按需 JS。
 */
export default defineConfig({
  build: {
    target: 'es2020',
    sourcemap: false,
    emptyOutDir: false,
    lib: {
      entry: {
        'mai-button': 'src/components/mai-button.ts',
        'mai-tag': 'src/components/mai-tag.ts',
        'mai-icon': 'src/components/mai-icon.ts',
        'mai-input': 'src/components/mai-input.ts',
        'mai-textarea': 'src/components/mai-textarea.ts',
        'mai-thinking': 'src/components/mai-thinking.ts',
        'mai-image-grid': 'src/components/mai-image-grid.ts',
        'mai-dialog': 'src/components/mai-dialog.ts',
        'mai-avatar': 'src/components/mai-avatar.ts',
        'mai-card': 'src/components/mai-card.ts',
        'mai-file-card': 'src/components/mai-file-card.ts',
        'mai-error-card': 'src/components/mai-error-card.ts',
        'mai-composer': 'src/components/mai-composer.ts',
        'mai-chat-stage': 'src/components/mai-chat-stage.ts',
        'mai-toolbar': 'src/components/mai-toolbar.ts',
        'mai-app-shell': 'src/components/mai-app-shell.ts',
        'mai-tabs': 'src/components/mai-tabs.ts',
        'mai-tab': 'src/components/mai-tab.ts',
        'mai-search': 'src/components/mai-search.ts',
        'mai-chip': 'src/components/mai-chip.ts',
        'mai-chips': 'src/components/mai-chips.ts',
        'mai-toast': 'src/components/mai-toast.ts',
        'mai-feeds': 'src/components/mai-feeds.ts',
        'mai-feed-cover': 'src/components/mai-feed-cover.ts',
        'mai-feed-expert': 'src/components/mai-feed-expert.ts',
        'mai-feed-skill': 'src/components/mai-feed-skill.ts',
        'mai-feed-connector': 'src/components/mai-feed-connector.ts',
        'mai-tooltip': 'src/components/mai-tooltip.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
});
