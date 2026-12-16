import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const archivo = readFileSync('src/assets/fonts/ArchivoBlack-Regular.ttf')
const gruppo = readFileSync('tests/fixtures/Gruppo-Regular.ttf')

test('shows Sans pesada with an Aa1 sample', async ({ page }) => {
  await page.goto('/')
  await page.locator('#token-font').click()
  const option = page.getByRole('option', { name: /Sans pesada/ })
  await expect(option.locator('[data-font-sample]')).toHaveText('Aa1')
})

test('applies a mocked Google family and keeps STL enabled', async ({ page }) => {
  await mockFamily(page, 'oswald', 'Oswald', archivo)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  await page.locator('#google-font-query').fill('Os')
  await page.locator('[data-family-id="oswald"]').click()
  await expect(page.locator('#google-font-style')).toBeVisible()
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
})

test('keeps the current label when the catalog fails', async ({ page }) => {
  await page.route('https://api.fontsource.org/**', (route) => route.abort())
  await page.goto('/')
  await page.locator('#google-font-query').fill('zz')
  await expect(page.locator('[data-font-error]')).toHaveText('A fonte não pôde ser obtida.')
  await expect(page.locator('#token-label')).toHaveValue('+10')
})

test('warns when a thin mocked family is small on the face', async ({ page }) => {
  await mockFamily(page, 'gruppo', 'Gruppo', gruppo)
  await page.goto('/')
  await page.locator('#token-width').fill('18')
  await page.locator('#token-height').fill('18')
  await page.locator('#google-font-query').fill('Gr')
  await page.locator('[data-family-id="gruppo"]').click()
  await expect(page.locator('[data-print-warning]')).toContainText('Face principal, elemento 1')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
})

async function mockFamily(page: import('@playwright/test').Page, id: string, family: string, bytes: Buffer) {
  await page.route('https://api.fontsource.org/v1/fonts', (route) =>
    route.fulfill({
      json: [{ id, family, subsets: ['latin'], weights: [400], styles: ['normal'], type: 'google' }],
    }),
  )
  await page.route(`https://api.fontsource.org/v1/fonts/${id}`, (route) =>
    route.fulfill({
      json: { variants: { '400': { normal: { latin: { url: { ttf: `https://cdn.test/${id}.ttf` } } } } } },
    }),
  )
  await page.route(`https://cdn.test/${id}.ttf`, (route) =>
    route.fulfill({ body: bytes, contentType: 'font/ttf' }),
  )
}
