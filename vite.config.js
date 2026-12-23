import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Dev serves the full-size originals in public/. The build ships the shrunk set in public-web/
// (tools/shrink-assets.mjs) under the site path naturalpattern.design/mirrorrooms/.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/mirrorrooms/' : '/',
  publicDir: command === 'build' ? 'public-web' : 'public',
  build: {
    outDir: 'docs',            // GitHub Pages serves the docs/ folder
    emptyOutDir: true,
    target: 'es2022',
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), rooms: resolve(import.meta.dirname, 'rooms.html') } },
  },
}));
