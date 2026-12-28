import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Le variabili d'ambiente stanno nella radice del monorepo.
  envDir: '../..',
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
});
