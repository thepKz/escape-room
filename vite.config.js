import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  esbuild: { target: 'es2022' },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        meta: resolve(import.meta.dirname, 'meta.html'),
        game1: resolve(import.meta.dirname, 'game1.html'),
        game2: resolve(import.meta.dirname, 'game2.html'),
        game3: resolve(import.meta.dirname, 'game3.html'),
        game4: resolve(import.meta.dirname, 'game4.html'),
        game5: resolve(import.meta.dirname, 'game5.html'),
      },
    },
  },
});
