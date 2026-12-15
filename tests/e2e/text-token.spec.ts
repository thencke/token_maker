import { expect, test } from '@playwright/test'

test('downloads an STL for a hexagon labeled +5', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Hexágono' }).click()
  await page.locator('#token-label').fill('+5')
  await page.locator('#token-width').fill('25')
  await page.locator('#token-height').fill('25')
  const stl = page.getByRole('button', { name: 'STL' })
  await expect(stl).toBeEnabled({ timeout: 20000 })
  const downloadPromise = page.waitForEvent('download')
  await stl.click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('.stl')
})
