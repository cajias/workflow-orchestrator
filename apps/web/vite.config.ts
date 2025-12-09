import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/mcp': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/workflows': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/executions': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/webhooks': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
});
