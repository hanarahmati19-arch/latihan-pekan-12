import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      DB_DATABASE: 'sipustaka_nest_test',
      DB_SYNC: 'true',
      JWT_SECRET: 'sipustaka_nest_test_secret_at_least_32_chars',
      JWT_EXPIRES_IN: '7d',
    },
  },
});
