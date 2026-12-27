import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    // No connection is made in tests: pg connects on the first query only.
    env: { DATABASE_URL: 'postgres://app:app@localhost:5432/app_test' },
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
