import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import path from 'path';

export default defineConfig({
  plugins: [solid()],
  root: path.resolve(__dirname),
  resolve: {
    alias: {
      '@your-org/qr-generator': path.resolve(__dirname, '../dist'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
