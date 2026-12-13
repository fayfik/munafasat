import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds to ../theme-app-noai so GitHub Pages serves it at /munafasat/theme-app-noai/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: '../theme-app-noai', emptyOutDir: true, assetsInlineLimit: 0 },
});
