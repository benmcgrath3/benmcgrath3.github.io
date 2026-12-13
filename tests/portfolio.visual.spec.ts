// Visual comparisons at 390, 810 and 1440 px. Settings live in playwright.config.ts.
// New captures land in .local-review/snapshots-pending. Only Ben's approved set becomes the baseline.
// Use a local static preview. These comparisons check appearance with movement frozen.
import { test, expect } from '@playwright/test'

const routes = [
  ['home', '/'],
  ['auld', '/auld-family-wines'],
  ['honeywell', '/honeywell'],
] as const

for (const [label, path] of routes) {
  for (const [width, height] of [[390, 844], [810, 1080], [1440, 960]] as const) {
    test(label + ' at ' + width + ' @visual', async ({ page, baseURL }) => {
      if (!baseURL || new URL(baseURL).hostname !== '127.0.0.1') {
        throw new Error('Set baseURL to the 127.0.0.1 preview.')
      }
      await page.setViewportSize({width, height})
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
      const remote = new Set<string>()
      await page.route('**/*', route => {
        const url = new URL(route.request().url())
        if (url.origin === new URL(baseURL).origin || ['data:', 'blob:'].includes(url.protocol)) {
          return route.continue()
        }
        remote.add(url.hostname)
        return route.abort()
      })
      const response = await page.goto(path, {waitUntil:'load'})
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('main')).toHaveCount(1)
      await expect(page.getByRole('heading', { level:1 })).toHaveCount(1)
      await page.evaluate(async () => {
        await document.fonts.ready
        document.querySelectorAll('video').forEach(v => v.pause())
        await Promise.all([...document.images].map(async img => {
          img.loading = 'eager'
          await img.decode()
        }))
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
      expect([...remote], 'First paint must be self-contained').toEqual([])
      await expect(page).toHaveScreenshot(label + '-' + width + '.png', {
        fullPage:true, animations:'disabled', caret:'hide', scale:'css',
      })
    })
  }
}
