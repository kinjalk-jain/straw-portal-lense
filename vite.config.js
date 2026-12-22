import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // Every browser with WebGL2, which the filter needs.
    target: ['chrome87', 'edge88', 'firefox78', 'safari15'],
  },
});
