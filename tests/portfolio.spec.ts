// Functional checks for the full site. Run with: npm test
import { test, expect, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'

const projects = ['auld-family-wines', 'equatorial-launch-australia', 'pirate-life-brewing', 'simply', 'honeywell',
  'hills-quarter', 'applewood-distillery', 'unico-zelo-wines', 'cry-baby-x-bacardi', 'lumination']
const projectPaths = projects.map(p => `/${p}`)
const pages = ['/', '/contact', ...projectPaths]

async function blockRemote(page: Page, baseURL: string) {
  const remote: string[] = []
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === new URL(baseURL).origin || ['data:', 'blob:'].includes(url.protocol)) return route.continue()
    remote.push(url.hostname)
    return route.abort()
  })
  return remote
}

test('exactly the expected pages are built', () => {
  const html = readdirSync('dist').filter((f: string) => f.endsWith('.html')).sort()
  expect(html).toEqual(['404.html', 'contact.html', 'happyco.html', 'index.html', ...projects.map(p => `${p}.html`)].sort())
})

test('sitemap lists the 12 indexable pages and robots points to it', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  const locs = [...xml.matchAll(/<loc>(.+?)<\/loc>/g)].map(m => new URL(m[1]!).pathname)
  expect(locs.sort()).toEqual(['/', ...['/contact', ...projectPaths]].sort())
  expect(xml).not.toContain('happyco')
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://benmcgrath.co/sitemap.xml')
})

test('withdrawal notice: 200, noindex, home link, still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const res = await page.goto('/happyco')
  expect(res?.status()).toBe(200)
  expect(await page.locator('meta[name=robots]').getAttribute('content')).toBe('noindex')
  await expect(page.getByRole('link', { name: 'Visit my portfolio home page.' })).toHaveAttribute('href', '/')
  expect(await page.locator('.glow').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
})

test('contact points people to LinkedIn, with no form', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('heading', { level: 1, name: 'Get in touch' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Reach me on LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\//)
  await expect(page.locator('form')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Back to the portfolio' })).toHaveAttribute('href', '/')
})

test('every page has its own title and description', async ({ page }) => {
  const seen = new Set<string>()
  for (const path of projectPaths) {
    await page.goto(path)
    const key = (await page.title()) + '|' + (await page.locator('meta[name=description]').getAttribute('content'))
    expect(seen.has(key), path).toBe(false)
    seen.add(key)
  }
})

for (const path of pages) {
  test(`${path} loads with one h1, landmarks and no outside requests`, async ({ page, baseURL }) => {
    const remote = await blockRemote(page, baseURL!)
    const res = await page.goto(path)
    expect(res?.status()).toBe(200)
    await expect(page.getByRole('main')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('contentinfo')).toHaveCount(path === '/contact' ? 0 : 1)
    expect(await page.locator('html').getAttribute('lang')).toBe('en-AU')
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(`https://benmcgrath.co${path}`)
    for (const img of await page.locator('main img').all()) expect(await img.getAttribute('alt')).not.toBeNull()
    expect(await page.locator('a[href=""], a:not([href])').count()).toBe(0)
    await page.waitForLoadState('networkidle')
    expect(remote).toEqual([])
  })
}

test('a missing address returns 404 with a home link', async ({ page }) => {
  const res = await page.goto('/not/a-real-page')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/')
})

test('home lists ten linked cards in order', async ({ page }) => {
  await page.goto('/')
  const titles = await page.locator('.grid .caption').allInnerTexts()
  expect(titles).toEqual(['Auld Family Wines', 'Equatorial Launch Australia', 'Pirate Life Brewing', 'Simply', 'Honeywell',
    'Hills Quarter', 'Applewood Distillery', 'Unico Zelo Wines', 'Cry Baby x Bacardi', 'Lumination'])
  await expect(page.locator('.grid a.card')).toHaveCount(10)
  await expect(page.getByRole('link', { name: 'Reach me on LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\//)
})

test('each project lists the nine other projects', async ({ page }) => {
  for (const path of projectPaths) {
    await page.goto(path)
    const items = page.locator('nav[aria-label="Other projects"] a')
    await expect(items).toHaveCount(9)
    await expect(items.filter({ hasText: (await page.locator('h1').innerText()) })).toHaveCount(0)
  }
})

test('keyboard: open a project, pause the loop, follow another project', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Reach me on LinkedIn' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Auld Family Wines' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/auld-family-wines$/)
  await page.getByRole('navigation', { name: 'Other projects' }).getByRole('link', { name: 'Honeywell' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/honeywell$/)
  const toggle = page.getByRole('button', { name: /Sine Lobbies product loop/ })
  await toggle.scrollIntoViewIfNeeded()
  await expect(toggle).toHaveAttribute('aria-label', /^Pause/, { timeout: 10_000 })
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-label', /^Play/)
  expect(await page.locator('video').evaluate(v => (v as HTMLVideoElement).paused)).toBe(true)
  await page.getByRole('link', { name: 'Auld Family Wines' }).last().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/auld-family-wines$/)
})

test('reduced motion: the loop does not start by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/honeywell')
  const video = page.locator('video')
  await video.scrollIntoViewIfNeeded()
  await page.waitForTimeout(1500)
  expect(await video.evaluate(v => (v as HTMLVideoElement).paused)).toBe(true)
  await expect(page.getByRole('button', { name: 'Play Sine Lobbies product loop' })).toBeVisible()
})

test('YouTube is only contacted after pressing play', async ({ page, baseURL }) => {
  const remote = await blockRemote(page, baseURL!)
  await page.goto('/honeywell')
  await page.waitForLoadState('networkidle')
  expect(remote).toEqual([])
  const play = page.getByRole('link', { name: 'Play 101 Collins St case study' })
  await expect(play).toHaveAttribute('href', 'https://www.youtube.com/watch?v=4ELh67eOaIA')
  await play.click()
  await expect(page.locator('iframe[title="101 Collins St case study"]')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Watch 101 Collins St case study on YouTube' })).toBeVisible()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('stories, films and links still work', async ({ page }) => {
    await page.goto('/honeywell')
    await expect(page.locator('video')).toHaveAttribute('controls', '')
    await expect(page.getByRole('link', { name: 'Play 101 Collins St case study' })).toHaveAttribute('href', /youtube\.com\/watch/)
    await page.goto('/')
    await expect(page.locator('.grid a.card')).toHaveCount(10)
  })
})

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('one tap on a card opens the project', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Honeywell' }).tap()
    await expect(page).toHaveURL(/\/honeywell$/)
  })
})

for (const width of [320, 390, 809, 810, 1199, 1200, 1440]) {
  test(`no sideways scrolling at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [...pages, '/happyco', '/missing-page']) {
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width)
    }
  })
}
