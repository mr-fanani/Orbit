import { defineConfig } from '@playwright/test'
const baseURL = 'http://localhost:5174'
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  timeout: 45000,
  expect: { timeout: 7500 },
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    timezoneId: 'Asia/Jakarta',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.ORBIT_TEST_RUNNING
    ? undefined
    : [
        {
          command: 'node server/dist/server.js',
          url: 'http://127.0.0.1:3011/api/v1/health',
          env: { NODE_ENV: 'test', AUTH_LIMIT: '200', APP_ORIGIN: baseURL, PORT: '3011' },
        },
        {
          command: 'npm exec -w client -- vite preview --port 5174 --configLoader runner',
          url: baseURL,
          env: { PORT: '3011' },
        },
      ],
})
