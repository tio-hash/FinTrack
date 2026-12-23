import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  expect: { timeout: 15000 },
  testMatch: '**/*.e2e.ts',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: { executablePath: process.env.FINTRACK_CHROME_PATH },
  },
  webServer: [
    {
      command: 'npx --yes firebase-tools@15.40.0 emulators:start --only auth --project demo-fintrack --config tests/firebase.json',
      port: 9099,
      timeout: 180000,
      stdout: 'ignore',
      stderr: 'ignore',
    },
    {
      command: 'npx vite --config tests/vite.config.ts --host 127.0.0.1 --port 4173 --strictPort',
      port: 4173,
    },
  ],
})
