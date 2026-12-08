import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    cssFileName: 'ui',
    sourcemap: true,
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
