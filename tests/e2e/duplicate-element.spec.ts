import { expect, test } from '@playwright/test'

test('duplicates an element on the same face and onto the other face', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })

  await page.getByRole('button', { name: '1 Texto' }).click({ button: 'right' })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '2 Texto' })).toHaveCount(0)

  await page.getByRole('button', { name: '1 Texto' }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Duplicar', exact: true }).click()
  await expect(page.getByRole('button', { name: '2 Texto' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#token-label')).toHaveValue('+10')

  await page.locator('#token-label').fill('+20')
  await page.getByRole('button', { name: '1 Texto' }).click()
  await expect(page.locator('#token-label')).toHaveValue('+10')

  await page.getByRole('button', { name: '2 Texto' }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Duplicar na outra face' }).click()
  await expect(page.getByRole('button', { name: 'Face oposta' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#token-label')).toHaveValue('+20')
  await page.getByRole('button', { name: 'Face principal' }).click()
  await expect(page.getByRole('button', { name: '1 Texto' })).toBeVisible()
  await expect(page.getByRole('button', { name: '2 Texto' })).toBeVisible()

  await page.getByRole('button', { name: 'Adicionar elemento' }).click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Duplicar', exact: true })).toHaveCount(0)
})

test('explains when a face is full and when mirror blocks the other face', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  const add = page.getByRole('button', { name: 'Adicionar elemento' })
  for (let count = 1; count < 6; count += 1) await add.click()

  await page.getByRole('button', { name: '1 Texto' }).click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Duplicar', exact: true })).toBeDisabled()
  await expect(page.locator('[data-slot="context-menu-content"]').getByText('Uma face aceita até seis elementos.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '6 Texto' })).toBeVisible()
  await expect(page.getByRole('button', { name: '7 Texto' })).toHaveCount(0)

  await page.getByRole('switch', { name: 'Espelhar faces' }).click()
  await page.getByRole('button', { name: '1 Texto' }).click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Duplicar na outra face' })).toBeDisabled()
  await expect(page.locator('[data-slot="context-menu-content"]').getByText('A face oposta repete a face principal.')).toBeVisible()
})
