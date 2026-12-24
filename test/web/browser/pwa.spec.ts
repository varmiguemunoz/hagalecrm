import { expect, test } from '@playwright/test'

test('serves a valid manifest for installing the app', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest')
  const manifest = await response.json()

  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/manifest+json')
  expect(manifest).toMatchObject({ name: 'HágaleCRM', display: 'standalone', start_url: '/' })
  expect(manifest.icons.map((icon: { purpose?: string }) => icon.purpose ?? 'any')).toContain('maskable')
})

test('registers the service worker', async ({ page }) => {
  await page.goto('/')
  await page.waitForURL(/\/sign-in/)

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)

  expect(scope).toMatch(/\/$/)
})

test('never caches requests to other origins', async ({ page }) => {
  await page.goto('/')
  await page.waitForURL(/\/sign-in/)
  await page.evaluate(async () => navigator.serviceWorker.ready)

  const cachedUrls = await page.evaluate(async () => {
    const urls: string[] = []
    for (const name of await caches.keys()) {
      const cache = await caches.open(name)
      urls.push(...(await cache.keys()).map((request) => request.url))
    }
    return urls
  })

  expect(cachedUrls.length).toBeGreaterThan(0)
  expect(cachedUrls.every((url) => url.startsWith(new URL(page.url()).origin))).toBe(true)
})
