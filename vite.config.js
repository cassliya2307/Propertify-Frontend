import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Increase chunk size warning limit — the main bundle includes shared portal infrastructure
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          // Split React into its own vendor chunk for long-term caching
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});