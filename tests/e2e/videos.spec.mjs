import { test, expect } from '@playwright/test'

test('features the newest upload and opens a playlist with working YouTube links', async ({ page, context }) => {
  // Fixed API responses make this test independent of credentials and upload timing.
  await page.route('**/api/videos?**', async (route) => {
    const params = new URL(route.request().url()).searchParams
    const items = params.has('playlist') ? [{ id: 'lesson', title: 'First lesson' }] : [{ id: 'latest', title: 'Latest video' }, { id: 'older', title: 'Older video' }]
    await route.fulfill({ json: { items, playlists: [{ id: 'PL1', title: 'Series one' }] } })
  })
  // Context routing also intercepts the new tab's first request.
  await context.route('https://www.youtube.com/watch?**', (route) => route.fulfill({ body: 'YouTube destination' }))
  await page.goto('/videos')
  await expect(page.getByRole('heading', { name: 'Latest video' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Older video' })).toBeVisible()
  const playlist = page.getByRole('button', { name: 'Series one' })
  await playlist.click()
  const dialog = page.getByRole('dialog', { name: 'Series one' })
  await expect(dialog).toBeVisible()
  const opened = page.waitForEvent('popup')
  await dialog.getByRole('link', { name: /First lesson/ }).click()
  const popup = await opened
  await expect(popup).toHaveURL('https://www.youtube.com/watch?v=lesson')
  await popup.close()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toHaveCount(0)
})

test('shows a retry after feed failure and a useful empty state after recovery', async ({ page }) => {
  // A provider outage should never strand the page on a loading indicator.
  let failed = false
  await page.route('**/api/videos?**', (route) => {
    if (failed) return route.fulfill({ json: { items: [], playlists: [] } })
    failed = true
    return route.fulfill({ status: 502, json: { error: 'YouTube is temporarily unavailable.' } })
  })
  await page.goto('/videos')
  await expect(page.getByText('YouTube is temporarily unavailable.')).toBeVisible()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText('No videos are available here yet.')).toBeVisible()
})

test('loads additional uploads and playlist videos without replacing the existing cards', async ({ page }) => {
  // Channel uploads and playlist items paginate independently.
  await page.route('**/api/videos?**', (route) => {
    const query = new URL(route.request().url()).searchParams
    const group = query.has('playlist') ? 'Playlist' : 'Upload'
    const pageNumber = query.has('page') ? 2 : 1
    return route.fulfill({ json: {
      items: [{ id: group + pageNumber, title: `${group} ${pageNumber}` }],
      nextPageToken: pageNumber === 1 ? 'next' : null,
      playlists: [{ id: 'PL1', title: 'Series one' }],
    } })
  })

  await page.goto('/videos')
  await page.getByRole('button', { name: 'More videos' }).click()
  await expect(page.getByRole('heading', { name: 'Upload 1' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Upload 2' })).toBeVisible()
  await page.getByRole('button', { name: 'Series one' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'More videos' }).click()
  await expect(dialog.getByRole('heading', { name: 'Playlist 1' })).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Playlist 2' })).toBeVisible()
})

test('shows real channel uploads and a public playlist without an API key', async ({ page }) => {
  // Use the production API route directly so an accidentally empty catalog fails this test.
  await page.goto('/videos')
  await expect(page.getByText('Latest upload', { exact: true })).toBeVisible({ timeout: 10000 })
  await expect(page.getByRole('heading', { name: 'Episode 1 The Territory Shift' })).toBeVisible()
  await page.getByRole('button', { name: 'Languages through the other lens' }).click()
  await expect(page.getByRole('dialog').getByRole('link', { name: /Episode 1 The Territory Shift/ }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=nJjm7Z00d2I')
})

test('renders static videos immediately and refreshes in the background without reloading', async ({ page }) => {
  // Hold the background request so we can verify the static snapshot is already visible.
  let releaseFetch
  const pending = new Promise((resolve) => { releaseFetch = resolve })
  await page.route('**/api/videos?**', async (route) => {
    await pending
    await route.fulfill({ json: {
      items: [{ id: 'fresh-1', title: 'Brand New Upload' }, { id: 'nJjm7Z00d2I', title: 'Episode 1 The Territory Shift' }],
      playlists: [{ id: 'PLZaWk3ykCJZo', title: 'Languages through the other lens' }],
    } })
  })

  await page.goto('/videos')
  await expect(page.getByRole('heading', { name: 'Episode 1 The Territory Shift' })).toBeVisible()
  await expect(page.getByText('Loading videos…')).toHaveCount(0)

  releaseFetch()
  await expect(page.getByRole('heading', { name: 'Brand New Upload' })).toBeVisible()
})

test('plays a muted interactive inline preview on hover and clears it on mouse leave', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<html><body>Player</body></html>' })
  )
  await page.goto('/videos')
  const firstCard = page.locator('article.project-card').first()
  await expect(firstCard.locator('iframe')).toHaveCount(0)

  await firstCard.hover()
  const iframe = firstCard.locator('iframe')
  await expect(iframe).toBeVisible({ timeout: 2000 })
  await expect(iframe).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/[\w-]+\?.*autoplay=1.*mute=1/)

  await page.mouse.move(0, 0)
  await expect(firstCard.locator('iframe')).toHaveCount(0)
})
