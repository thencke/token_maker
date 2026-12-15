import { expect, test } from '@playwright/test'

test('keeps the page fixed and scrolls only the parameter column', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  const scrolls = await page.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight + 1)
  expect(scrolls).toBe(true)
  const preview = page.getByText('Pré-visualização')
  const before = await preview.boundingBox()
  await page.locator('aside').evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  const after = await preview.boundingBox()
  expect(after?.y).toBe(before?.y)
})

test('stacks the parameters above the preview on a narrow window', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 800 })
  await page.goto('/')
  const parameters = await page.locator('aside').boundingBox()
  const preview = await page.getByText('Pré-visualização', { exact: true }).boundingBox()
  expect(parameters && preview && parameters.y < preview.y).toBe(true)
  const scrolls = await page.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight + 1)
  expect(scrolls).toBe(true)
})
