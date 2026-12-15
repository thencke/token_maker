import { expect, test } from '@playwright/test'

test('reload restores the initial design and does not upload it', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4173')) requests.push(request.url())
  })
  await page.goto('/')
  await page.locator('#token-label').fill('ABC')
  await page.reload()
  await expect(page.locator('#token-label')).toHaveValue('+10')
  expect(requests).toEqual([])
})
