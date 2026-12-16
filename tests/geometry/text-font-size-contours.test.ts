import { describe, expect, it } from 'vitest'
import { sansContours } from '../../src/geometry/display-fonts'
import type { Vec2 } from '../../src/geometry/profiles'

function height(contours: Vec2[][]): number {
  const ys = contours.flat().map((point) => point[1])
  return Math.max(...ys) - Math.min(...ys)
}

describe('fixed text font size contours', () => {
  it('keeps capital H height within 0.1 mm of fontSizeMm', async () => {
    for (const size of [6, 10]) {
      const contours = await sansContours('H', size)
      expect(height(contours)).toBeCloseTo(size, 1)
    }
  })

  it('scales +10 with fontSizeMm without depending on a box', async () => {
    const small = await sansContours('+10', 4)
    const large = await sansContours('+10', 12)
    expect(height(large) / height(small)).toBeCloseTo(3, 1)
  })
})
