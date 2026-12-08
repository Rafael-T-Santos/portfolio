import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // tests/e2e é do Playwright
    include: ['tests/*.test.ts'],
  },
});
