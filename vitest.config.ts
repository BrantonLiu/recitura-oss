import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@recitura/contracts': fileURLToPath(new URL('./packages/contracts/src/index.ts', import.meta.url)),
      '@recitura/test-kit': fileURLToPath(new URL('./packages/test-kit/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts'],
    environment: 'node',
    coverage: {
      reporter: ['text', 'html'],
      include: ['packages/domain/src/**/*.ts', 'apps/api/src/**/*.ts'],
      exclude: ['packages/**/*.test.ts'],
    },
  },
});
