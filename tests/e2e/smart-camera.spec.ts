import { expect, type Page, test } from '@playwright/test'

async function waitForPreview(page: Page) {
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
  const host = page.locator('[data-view-face]')
  await expect(host).toHaveAttribute('data-view-face', 'principal')
  await expect.poll(async () => Number(await host.getAttribute('data-camera-z'))).toBeGreaterThan(0)
  return host
}

async function orbitPreview(page: Page) {
  const canvas = page.locator('canvas')
  const box = await canvas.boundingBox()
  expect(box).toBeTruthy()
  if (!box) throw new Error('missing canvas')
  const startX = box.x + box.width * 0.5
  const startY = box.y + box.height * 0.5
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX + 120, startY + 40, { steps: 12 })
  await page.mouse.up()
}

async function changeThickness(page: Page, value: string) {
  const thickness = page.locator('#token-thickness')
  await thickness.fill(value)
  await thickness.blur()
  await expect(page.getByRole('button', { name: 'STL' })).toBeEnabled({ timeout: 20000 })
}

test('keeps the camera after parameter edits and resets only when switching faces', async ({ page }) => {
  await page.goto('/')
  const host = await waitForPreview(page)
  const initialZ = Number(await host.getAttribute('data-camera-z'))

  await orbitPreview(page)
  await expect
    .poll(async () => Number(await host.getAttribute('data-camera-z')))
    .not.toBeCloseTo(initialZ, 1)
  const afterOrbitZ = Number(await host.getAttribute('data-camera-z'))

  await changeThickness(page, '2.4')
  await expect
    .poll(async () => Number(await host.getAttribute('data-camera-z')))
    .toBeCloseTo(afterOrbitZ, 1)

  await page.getByRole('button', { name: 'Face oposta' }).click()
  await expect(host).toHaveAttribute('data-view-face', 'opposite')
  await expect.poll(async () => Number(await host.getAttribute('data-camera-z'))).toBeLessThan(0)
  const oppositeDefaultZ = Number(await host.getAttribute('data-camera-z'))

  await orbitPreview(page)
  await expect
    .poll(async () => Number(await host.getAttribute('data-camera-z')))
    .not.toBeCloseTo(oppositeDefaultZ, 1)
  const oppositeOrbitZ = Number(await host.getAttribute('data-camera-z'))

  await changeThickness(page, '3.0')
  await expect
    .poll(async () => Number(await host.getAttribute('data-camera-z')))
    .toBeCloseTo(oppositeOrbitZ, 1)

  await page.getByRole('button', { name: 'Face principal' }).click()
  await expect(host).toHaveAttribute('data-view-face', 'principal')
  await expect.poll(async () => Number(await host.getAttribute('data-camera-z'))).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Face principal' }).click()
  await expect(host).toHaveAttribute('data-view-face', 'principal')
})
