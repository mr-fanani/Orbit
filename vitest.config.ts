import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: {
    include: ['server/tests/**/*.test.ts', 'client/src/**/*.test.tsx'],
    env: { NODE_ENV: 'test', AUTH_LIMIT: '100' },
    testTimeout: 20000,
  },
})
