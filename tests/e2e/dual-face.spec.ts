import { expect, test } from '@playwright/test'

test('mirror hides the opposite face and a blocked code names that face', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  await page.getByRole('button', { name: 'Face oposta' }).click()
  await page.getByRole('button', { name: 'Adicionar elemento' }).click()
  await page.getByRole('button', { name: 'QR' }).click()
  await expect(page.getByRole('alert')).toContainText('Face oposta')
  await expect(page.getByRole('button', { name: 'STL' })).toBeDisabled()

  await page.getByRole('switch', { name: 'Espelhar faces' }).click()
  await expect(page.getByRole('button', { name: 'Face oposta' })).toHaveCount(0)
  await page.getByRole('switch', { name: 'Espelhar faces' }).click()
  await expect(page.getByRole('button', { name: 'Face oposta' })).toBeVisible()
})
