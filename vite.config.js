import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // relative paths, so the built site works on GitHub Pages (…github.io/<repo>/) and any other host
  base: './',
});
