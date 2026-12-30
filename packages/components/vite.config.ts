import { defineConfig } from 'vite';
import { scopeShellCss } from './scope-shell-css';

export default defineConfig({
  css: { postcss: { plugins: [scopeShellCss()] } },
  build: {
    target: 'es2020',
    cssFileName: 'ui',
    sourcemap: false,
    lib: {
      entry: 'src/register.ts',
      formats: ['es', 'iife'],
      name: 'MoreAI',
      fileName: (format) => (format === 'es' ? 'mai.esm.js' : 'mai.iife.js'),
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
