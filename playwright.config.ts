// Local checks only. The preview server binds to 127.0.0.1. Reports and screenshots stay in .local-review/ (ignored by Git).
import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PREVIEW_PORT ?? 4321)
const baseURL = `http://127.0.0.1:${port}`
// Fresh captures go to "pending" until Ben approves them. Approved baselines live in "approved".
const set = process.env.SNAPSHOT_SET === 'approved' ? 'approved' : 'pending'

export default defineConfig({
  testDir: './tests',
  outputDir: '.local-review/test-results',
  snapshotPathTemplate: `.local-review/snapshots-${set}/{arg}{ext}`,
  reporter: [['list'], ['html', { outputFolder: '.local-review/report', open: 'never' }]],
  fullyParallel: true,
  use: {
    baseURL,
    // PW_CHANNEL=chrome uses an installed Google Chrome. Otherwise Playwright's own Chromium
    // (install once with: npx playwright install chromium).
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run preview -- --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
