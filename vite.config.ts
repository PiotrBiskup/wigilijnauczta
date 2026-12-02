import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: '/wigilijnauczta/',
  plugins: [preact()],
  build: { chunkSizeWarningLimit: 900 },
});
