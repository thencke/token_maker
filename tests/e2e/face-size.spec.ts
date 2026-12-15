import { expect, test } from '@playwright/test'

test('keeps width and height independent and rejects 251 mm', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  const width = page.locator('#token-width')
  const height = page.locator('#token-height')
  await width.click({ clickCount: 3 })
  await width.pressSequentially('20')
  await expect(width).toHaveValue('20')
  await width.fill('48')
  await height.fill('24')
  await expect(page.getByText('48 × 24 ×')).toBeVisible()
  await width.fill('251')
  await width.blur()
  await expect(width).toHaveValue('48')
  await expect(height).toHaveValue('24')
})
