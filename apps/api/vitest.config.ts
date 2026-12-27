import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    // No connection is made in tests: pg connects on the first query only.
    env: { DATABASE_URL: 'postgres://app:app@localhost:5432/app_test' },
    root: './',
    include: ['**/*.spec.ts'],
  },
});
