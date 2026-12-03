import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Pictures on the published site get calm names instead of the camera's random ones:
// saving a picture gives «Incidentia_Nova_0001.jpg», «Incidentia_Nova_0002.webp» …
const IMAGE = /\.(jpe?g|png|gif|webp|avif|heic|svg)$/i;
const numbers = new Map();
const pictureName = (info) => {
  const name = (info.names && info.names[0]) || info.name || '';
  if (!IMAGE.test(name)) return 'assets/[name]-[hash][extname]';
  const key = (info.originalFileNames && info.originalFileNames[0]) || name;
  if (!numbers.has(key)) numbers.set(key, numbers.size + 1);
  return `assets/Incidentia_Nova_${String(numbers.get(key)).padStart(4, '0')}[extname]`;
};

export default defineConfig({
  plugins: [react()],
  // relative paths, so the built site works on GitHub Pages (…github.io/<repo>/) and any other host
  base: './',
  build: {
    rollupOptions: { output: { assetFileNames: pictureName } },
  },
});
