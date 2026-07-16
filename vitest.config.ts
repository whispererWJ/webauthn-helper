import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['lib/**/*.test.ts', 'example/**/*.test.ts', 'example/**/*.test.tsx'],
    exclude: ['node_modules', 'dist', 'dist-example', '**/*.e2e.spec.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './example/src'),
      'webauthn-helper': resolve(__dirname, './lib/index.ts'),
    },
  },
});
