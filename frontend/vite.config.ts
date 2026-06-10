// vite.config.ts
// @ts-nocheck
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // /api/auth/me -> http://localhost:3000/api/auth/me
      },
      '/static': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // /static/menu/espresso.jpg -> http://localhost:3000/static/menu/espresso.jpg
      },
    },
  },
});