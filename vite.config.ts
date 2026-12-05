import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/statystyki-api/' : '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api/jgp': {
        target: 'https://api.nfz.gov.pl/app-stat-api-jgp',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/jgp/, ''),
        timeout: 15000,
      },
      '/api/ra': {
        target: 'https://api.nfz.gov.pl/app-stat-api-ra',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ra/, ''),
        timeout: 15000,
      },
      '/api/pl': {
        target: 'https://api.nfz.gov.pl/app-stat-api-pl',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/pl/, ''),
        timeout: 15000,
      },
      '/api/ch': {
        target: 'https://api.nfz.gov.pl/app-stat-api-ch',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ch/, ''),
        timeout: 15000,
      },
    },
  },
}));
