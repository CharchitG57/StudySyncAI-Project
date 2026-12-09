import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/auth': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/documents': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/notes': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/quiz': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/knowledge-gap': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/exam-trends': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/teacher': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/system': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
});
