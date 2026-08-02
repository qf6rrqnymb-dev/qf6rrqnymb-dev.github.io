import { defineConfig } from 'vitest/config';

// Domain/lib tests are pure functions — no DOM needed, so the default 'node'
// environment is enough and keeps unit tests fast.
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/__tests__/**/*.test.ts'],
  },
});
