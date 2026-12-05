import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [{
    command: 'npm run start -- --port 4100',
    url: 'http://localhost:4100',
    timeout: 30000,
    env: { LEDGER_ROOM_ENABLED: 'false', YOUTUBE_API_KEY: '', YOUTUBE_CHANNEL_ID: '', YOUTUBE_CHANNEL_HANDLE: '' },
  }, {
    command: 'npm run start -- --port 4101',
    url: 'http://localhost:4101',
    timeout: 30000,
    env: { LEDGER_ROOM_ENABLED: 'true' },
  }],
})
