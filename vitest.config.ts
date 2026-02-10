import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    snapshotFormat: {
      escapeString: true,
      printBasicPrototype: true,
    },
  },
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'solid-js',
  },
});
