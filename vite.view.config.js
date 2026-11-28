// Builds a viewable copy into  _se-nettstedet/  — open  _se-nettstedet/index.html  by double-clicking.
// Code, styles and fonts are inside index.html; your archive files sit next to it in  assets/.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
  // the code is inlined into index.html, so file paths must be relative to index.html itself
  experimental: {
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === 'js') return { runtime: JSON.stringify(`./${filename}`) };
      return { relative: true };
    },
  },
  build: {
    outDir: '_se-nettstedet',
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: (file) => /\.(woff2?|ttf|otf)$/i.test(file),
    chunkSizeWarningLimit: 5000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
