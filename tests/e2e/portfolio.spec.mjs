import { test, expect } from '@playwright/test'
import { makeRng } from '../../src/vendor/ledger/rng.mjs'
import { genPattern, genTimetable, solveTrail } from '../../src/vendor/ledger/trail.mjs'

test('main navigation renders without horizontal overflow or runtime errors', async ({ page }) => {
  // A mocked feed failure should still leave the existing article archive usable.
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/medium-posts', (route) => route.fulfill({ status: 502, json: { error: 'Unavailable' } }))
  await page.goto('/')
  for (const [name, path] of [['About', '/about'], ['Experience', '/experience'], ['Projects', '/Projects'], ['Videos', '/videos'], ['Articles', '/Articles']]) {
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(path + '$'))
    await expect(page.getByRole('main')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
  await expect(page.getByText('Recent posts are temporarily unavailable.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'All Articles' })).toBeVisible()
  expect(errors).toEqual([])
})

test('filters projects and keeps the sampler usable without WebGL', async ({ page }) => {
  // WebGL can be disabled on real devices. Filtering, themes, and play still work.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes('webgl') ? null : original.call(this, type, ...args)
    }
  })
  await page.goto('/Projects')
  await expect(page.getByRole('heading', { name: 'Crack the Ledger' })).toBeVisible()
  await expect(page.locator('.project-scene canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'AI', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: '2 projects' })).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Kadhai Surukkam' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tanstack Query' })).toHaveCount(0)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: '9 projects' })).toHaveCount(1)
  const switchTheme = page.getByRole('button', { name: /Use (dark|light) theme/ })
  const original = await switchTheme.getAttribute('aria-label')
  await switchTheme.click()
  await expect(switchTheme).not.toHaveAttribute('aria-label', original)
})

test('Three.js renders its decorative canvas without an animation loop', async ({ page }) => {
  // Chromium's software WebGL covers the actual renderer rather than mocking Three.js.
  await page.goto('/Projects')
  await expect(page.locator('.project-scene canvas')).toBeVisible()
})

test('checks wrong and correct answers, shows a hint, and resets on a new case', async ({ page }) => {
  // Control only the puzzle seed so both game families can be followed through the UI.
  const pick = (kind) => Array.from({ length: 100 }, (_, seed) => seed).find((seed) => makeRng(seed).int(0, 1) === kind)
  const seeds = [pick(0), pick(1)]
  await page.addInitScript((initialSeed) => {
    const original = crypto.getRandomValues.bind(crypto)
    window.ledgerTestSeed = initialSeed
    crypto.getRandomValues = (array) => {
      if (array instanceof Uint32Array && array.length === 1) {
        array[0] = window.ledgerTestSeed
        return array
      }
      return original(array)
    }
  }, seeds[0])
  await page.goto('/Projects')
  const puzzle = page.getByRole('region', { name: 'Crack the Ledger' })
  const answer = puzzle.getByRole('textbox')
  await puzzle.getByRole('button', { name: 'Check answer' }).click()
  await expect(puzzle.getByRole('status')).toHaveText('Enter a number to check your answer.')
  await answer.fill('0')
  await answer.press('Enter')
  await expect(puzzle.getByRole('status')).toContainText('Try again')
  await puzzle.getByRole('button', { name: 'Hint' }).click()
  await expect(puzzle.getByText('Compare neighboring amounts.', { exact: false })).toBeVisible()
  for (const [kind, generator] of [genPattern, genTimetable].entries()) {
    const rng = makeRng(seeds[kind])
    rng.int(0, 1)
    const correct = solveTrail(generator(rng.int(1, 2), rng).data)
    await answer.fill(kind === 0 ? correct : correct.replace(/^(..)/, '$1:'))
    await answer.press('Enter')
    await expect(puzzle.getByRole('status')).toHaveText('Case solved!')
    if (kind === 0) {
      // Change the seed explicitly so internal framework calls cannot consume the next case.
      await page.evaluate((seed) => { window.ledgerTestSeed = seed }, seeds[1])
      await puzzle.getByRole('button', { name: 'New puzzle' }).click()
      await expect(answer).toHaveValue('')
      await expect(puzzle.getByRole('status')).toBeEmpty()
    }
  }
})

test('keeps the separate game page disabled when no launch is configured', async ({ request }) => {
  // Direct requests must not bypass the hold, even if someone guesses the route.
  const response = await request.get('/ledger-room')
  expect(response.status()).toBe(404)
  expect(response.headers()['x-robots-tag']).toContain('noindex')
})

test('the enabled game page is unlisted and points to the supplied game', async ({ page }) => {
  // Start a second server to exercise the launch switch without publishing the route.
  const response = await page.goto('http://localhost:4101/ledger-room')
  expect(response.status()).toBe(200)
  expect(response.headers()['x-robots-tag']).toContain('noindex')
  await expect(page.getByRole('link', { name: /Play the full game on Vercel/ })).toHaveAttribute('href', 'https://syndicate-ledger.vercel.app/')
  await expect(page.getByRole('heading', { name: 'Crack the Ledger' })).toBeVisible()
})

test('the video API serves the public catalog without a key and rejects invalid requests', async ({ request }) => {
  // The public route can use the committed snapshot even if YouTube is unreachable.
  const catalog = await request.get('/api/videos')
  const data = await catalog.json()
  expect(data.channelUrl).toBe('https://www.youtube.com/@guhandelta')
  expect(data.items.some(({ id }) => id === 'nJjm7Z00d2I')).toBe(true)
  expect(data.playlists.some(({ id }) => id === 'PLZaWk3ykCJZo')).toBe(true)
  const playlist = await request.get('/api/videos?playlist=PLZaWk3ykCJZo')
  expect((await playlist.json()).items).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'nJjm7Z00d2I' })]))
  expect((await request.get('/api/videos?playlist=unknown')).status()).toBe(404)
  expect((await request.post('/api/videos')).status()).toBe(405)
  expect((await request.get('/api/videos?playlist=invalid%20id')).status()).toBe(400)
  expect((await request.get('/api/videos?page=invalid%20code')).status()).toBe(400)
})

test('preserves direct URLs, route metadata, and active navigation', async ({ page, request }) => {
  // Direct visits and client navigation should both work after replacing the router.
  await page.goto('/Education')
  await expect(page).toHaveTitle('Education | Guhaprasaanth Nandagopal')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveTitle('Projects | Guhaprasaanth Nandagopal')
  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Explore my work|Explore my projects/)
  expect(await (await request.get('/api/hello')).json()).toEqual({ name: 'John Doe' })
  const preflight = await request.fetch('/api/medium-posts', { method: 'OPTIONS' })
  expect(preflight.status()).toBe(204)
  expect(preflight.headers()['access-control-allow-origin']).toBe('*')
  expect((await request.get('/api/videos?playlist=one&playlist=two')).status()).toBe(400)
})

test('follows the OS theme until explicitly changed, then remembers the choice', async ({ page }) => {
  // Next's shared layout should apply the same theme on direct loads and client navigation.
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  await page.getByRole('button', { name: 'Use dark theme' }).click()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
})

test('keeps Experience light throughout scrolling when the OS uses dark mode', async ({ page }) => {
  // The page used to fall back to the OS background while still rendering light-mode text colors.
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.goto('/experience')
  const body = page.locator('body')
  await expect(body).toHaveCSS('background-image', 'none')
  await expect(body).toHaveCSS('background-color', 'rgb(245, 245, 245)')
  const lastRole = page.getByRole('heading', { name: /WV Aquavit/ })
  await lastRole.scrollIntoViewIfNeeded()
  await expect(lastRole).toBeVisible()
  await expect(lastRole).toHaveCSS('color', 'rgb(55, 65, 81)')
  await expect(body).toHaveCSS('background-color', 'rgb(245, 245, 245)')
})

test('launches either full game from the Projects sampler', async ({ page }) => {
  // The public links are available even while the separate game room is disabled.
  await page.goto('/Projects')
  const demo = page.getByRole('region', { name: 'Crack the Ledger' })
  for (const [label, href] of [
    [/Play the full game on Vercel/, 'https://syndicate-ledger.vercel.app/'],
    [/Play on GitHub Pages/, 'https://guhandelta.github.io/Syndicate-Ledger/#/town'],
  ]) {
    const link = demo.getByRole('link', { name: label })
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAttribute('target', '_blank')
  }
})

test('animates the Experience timeline as work entries scroll into view', async ({ page }) => {
  // Verify both the progress rail and the entry transition without animating the background.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/experience')
  const rail = page.getByTestId('experience-progress')
  const lastEntry = page.getByRole('heading', { name: /WV Aquavit/ }).locator('..')
  const startingHeight = (await rail.boundingBox()).height
  await expect(lastEntry).not.toHaveCSS('transform', 'none')
  await lastEntry.scrollIntoViewIfNeeded()
  await expect.poll(async () => (await rail.boundingBox()).height).toBeGreaterThan(startingHeight + 100)
  await expect(lastEntry).toHaveCSS('transform', 'none')
})

test('keeps the Experience timeline static with reduced motion', async ({ page }) => {
  // The rail remains visible and entries need no animation to reach their final positions.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience')
  const rail = page.getByTestId('experience-progress')
  const lastEntry = page.getByRole('heading', { name: /WV Aquavit/ }).locator('..')
  await expect(rail).toHaveCSS('transform', 'none')
  await lastEntry.scrollIntoViewIfNeeded()
  await expect(rail).toHaveCSS('transform', 'none')
  await expect(lastEntry).toHaveCSS('transform', 'none')
})

test('renders Articles statically with images, dark-mode contrast, and background refresh', async ({ page }) => {
  let releaseFetch
  const pending = new Promise((resolve) => { releaseFetch = resolve })
  await page.route('**/api/medium-posts', async (route) => {
    await pending
    await route.fulfill({
      json: {
        posts: [
          {
            title: 'Fresh Background Post',
            link: 'https://medium.com/@guhaprasaanth/fresh-background-post',
            pubDate: 'Mon, 07 Dec 2026 12:00:00 GMT',
            image: 'https://cdn-images-1.medium.com/max/1024/1*702Mmi2nJSsfbHaJoi4VRA.png',
            description: 'Fresh post description.',
          },
        ],
      },
    })
  })

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/Articles')

  // Static snapshot renders immediately with images and readable 4th-card color in dark mode.
  const firstHeading = page.getByRole('heading', { name: "The User Isn't Confused. Maybe the Interface Is." })
  const fourthHeading = page.getByRole('heading', { name: /The User Isn’t Lying/ })
  await expect(firstHeading).toBeVisible()
  await expect(fourthHeading).toBeVisible()
  await expect(fourthHeading).not.toHaveCSS('color', 'rgba(27, 27, 27, 0.9)')
  await expect(page.locator('article img')).toHaveCount(10)

  releaseFetch()
  await expect(page.getByRole('heading', { name: 'Fresh Background Post' })).toBeVisible()
})

test('catches the sneaky ninja, links Yes to Syndicate Ledger, and walks away on No', async ({ page }) => {
  await page.goto('/')
  const ninja = page.getByTestId('sneaky-ninja-button')
  await expect(ninja).toBeVisible({ timeout: 8000 })
  await ninja.click()

  const dialog = page.getByRole('dialog')
  await expect(page.getByTestId('sad-ninja')).toBeVisible()
  await expect(dialog).toContainText("Ok, you've got me, would you help me solve a crime?")
  await expect(dialog.getByRole('link', { name: 'Yes', exact: true })).toHaveAttribute(
    'href',
    'https://github.com/guhandelta/Syndicate-Ledger'
  )

  await dialog.getByRole('button', { name: 'No', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByTestId('sneaky-ninja-layer')).toHaveCount(0, { timeout: 6000 })
})

test('hides the peeking sneaky ninja when the page scrolls', async ({ page }) => {
  await page.goto('/experience')
  const ninja = page.getByTestId('sneaky-ninja-button')
  await expect(ninja).toBeVisible({ timeout: 8000 })
  await page.evaluate(() => window.scrollBy(0, 200))
  await expect(ninja).toHaveCount(0, { timeout: 2000 })
})
