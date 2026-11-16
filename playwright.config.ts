import { defineConfig, devices } from '@playwright/test'

// PW_PORT：复用已在运行的 astro preview（Astro 同时只允许一个 preview）
const port = Number(process.env.PW_PORT ?? 4322)

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  use: { baseURL: `http://localhost:${port}` },
  webServer: { command: `npm run preview -- --port ${port}`, port, reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'msedge' } },
  ],
})
