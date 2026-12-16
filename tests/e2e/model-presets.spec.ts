import { expect, type Page, test } from '@playwright/test'
import { STORAGE_KEY } from '../../src/domain/preset-storage'

async function waitReady(page: Page) {
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
}

async function changeThickness(page: Page, value: string) {
  const thickness = page.locator('#token-thickness')
  await thickness.fill(value)
  await thickness.blur()
  await waitReady(page)
}

async function openPresetSelect(page: Page) {
  await page.locator('#model-preset').click()
}

async function choosePresetOption(page: Page, name: string | RegExp) {
  await openPresetSelect(page)
  await page.getByRole('option', { name }).click()
}

async function saveNamedPreset(page: Page, name: string) {
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await page.locator('#preset-name').fill(name)
  await page.getByRole('dialog', { name: 'Salvar modelo' }).getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByRole('dialog', { name: 'Salvar modelo' })).toHaveCount(0)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate((key) => window.localStorage.removeItem(key), STORAGE_KEY)
  await page.reload()
  await waitReady(page)
})

test('saves a named preset, survives reload, and reconstitutes the piece', async ({ page }) => {
  await changeThickness(page, '4.0')
  await saveNamedPreset(page, 'Ficha ferramentas')
  await expect(page.locator('[data-unsaved-indicator]')).toHaveCount(0)

  await page.reload()
  await waitReady(page)
  await choosePresetOption(page, 'Ficha ferramentas')
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('4')
  await expect(page.locator('#model-preset')).toHaveAttribute('aria-label', 'Ficha ferramentas')
})

test('switches between presets and cancels a dirty switch', async ({ page }) => {
  await changeThickness(page, '4.0')
  await saveNamedPreset(page, 'Moeda')

  await page.getByRole('button', { name: 'Novo', exact: true }).click()
  await waitReady(page)
  await page.getByRole('button', { name: 'Hexágono' }).click()
  await waitReady(page)
  await saveNamedPreset(page, 'Ficha ferramentas')

  await choosePresetOption(page, 'Moeda')
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('4')

  await choosePresetOption(page, 'Ficha ferramentas')
  await waitReady(page)
  await expect(page.getByRole('button', { name: 'Hexágono' })).toHaveAttribute('aria-pressed', 'true')

  await changeThickness(page, '2.4')
  await expect(page.locator('[data-unsaved-indicator]')).toBeVisible()
  await choosePresetOption(page, 'Moeda')
  await page.getByRole('dialog', { name: 'Salvar alterações?' }).getByRole('button', { name: 'Cancelar' }).click()
  await expect(page.locator('#token-thickness')).toHaveValue('2.4')
  await expect(page.locator('#model-preset')).toHaveAttribute('aria-label', /Ficha ferramentas/)

  await choosePresetOption(page, 'Moeda')
  await page.getByRole('dialog', { name: 'Salvar alterações?' }).getByRole('button', { name: 'Descartar' }).click()
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('4')
})

test('new model save and discard flows', async ({ page }) => {
  await changeThickness(page, '4.0')
  await page.getByRole('button', { name: 'Novo', exact: true }).click()
  await page.getByRole('dialog', { name: 'Salvar alterações?' }).getByRole('button', { name: 'Descartar' }).click()
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('3')
  await expect(page.locator('#model-preset')).toHaveAttribute('aria-label', /Novo modelo/)

  await changeThickness(page, '5.0')
  await page.getByRole('button', { name: 'Novo', exact: true }).click()
  await page.getByRole('dialog', { name: 'Salvar alterações?' }).getByRole('button', { name: 'Salvar' }).click()
  await page.locator('#preset-name').fill('Temp')
  await page.getByRole('dialog', { name: 'Salvar modelo' }).getByRole('button', { name: 'Salvar' }).click()
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('3')
  await choosePresetOption(page, 'Temp')
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('5')
})

test('overwrite confirmation replaces the stored preset', async ({ page }) => {
  await changeThickness(page, '4.0')
  await saveNamedPreset(page, 'Ficha ferramentas')

  await changeThickness(page, '2.0')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await page.locator('#preset-name').fill('ficha ferramentas')
  await page.getByRole('dialog', { name: 'Salvar modelo' }).getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText(/Já existe/)).toBeVisible()
  await page.getByRole('dialog', { name: 'Salvar modelo' }).getByRole('button', { name: 'Substituir' }).click()
  await expect(page.getByRole('dialog', { name: 'Salvar modelo' })).toHaveCount(0)

  await page.reload()
  await waitReady(page)
  await choosePresetOption(page, 'Ficha ferramentas')
  await waitReady(page)
  await expect(page.locator('#token-thickness')).toHaveValue('2')
})

test('shows unsaved indicator and default after new', async ({ page }) => {
  await changeThickness(page, '4.0')
  await saveNamedPreset(page, 'Ficha ferramentas')
  await expect(page.locator('#model-preset')).toHaveAttribute('aria-label', 'Ficha ferramentas')

  await changeThickness(page, '2.8')
  await expect(page.locator('[data-unsaved-indicator]')).toBeVisible()
  await expect(page.locator('#model-preset')).toHaveAttribute('data-dirty', 'true')

  await page.getByRole('button', { name: 'Novo', exact: true }).click()
  await page.getByRole('dialog', { name: 'Salvar alterações?' }).getByRole('button', { name: 'Descartar' }).click()
  await waitReady(page)
  await expect(page.locator('#model-preset')).toHaveAttribute('aria-label', /Novo modelo/)
  await expect(page.locator('[data-unsaved-indicator]')).toHaveCount(0)
})
