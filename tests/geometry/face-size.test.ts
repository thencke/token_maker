import { describe, expect, it } from 'vitest'
import { announcedHeight, initialTokenDesign, type Shape } from '../../src/domain/token-design'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

function sized(shape: Shape, widthMm: number, heightMm: number) {
  return { ...initialTokenDesign, shape, widthMm, heightMm }
}

describe('face size', () => {
  it('keeps a square box when both measures match', async () => {
    for (const shape of ['square', 'circle'] as const) {
      const bounds = geometryBounds((await buildToken(sized(shape, 32, 32))).union)
      expect(bounds.maxX - bounds.minX).toBeCloseTo(32, 0)
      expect(bounds.maxY - bounds.minY).toBeCloseTo(32, 0)
    }
  })

  it('draws a 48 by 24 rectangle and a 40 by 22 oval', async () => {
    const rectangle = geometryBounds((await buildToken(sized('square', 48, 24))).union)
    expect(rectangle.maxX - rectangle.minX).toBeCloseTo(48, 0)
    expect(rectangle.maxY - rectangle.minY).toBeCloseTo(24, 0)
    const oval = geometryBounds((await buildToken(sized('circle', 40, 22))).base)
    expect(oval.maxX - oval.minX).toBeCloseTo(40, 0)
    expect(oval.maxY - oval.minY).toBeCloseTo(22, 0)
    expect(announcedHeight(sized('square', 48, 24))).toBe(announcedHeight(initialTokenDesign))
  })

  it('stretches the other outlines and keeps the ring inside', async () => {
    for (const shape of ['triangle', 'pentagon', 'hexagon', 'heptagon', 'octagon'] as const) {
      const solids = await buildToken(sized(shape, 50, 30))
      const bounds = geometryBounds(solids.union)
      expect(bounds.maxX - bounds.minX).toBeCloseTo(50, 0)
      expect(bounds.maxY - bounds.minY).toBeCloseTo(30, 0)
      const detail = geometryBounds(solids.detail)
      expect(detail.maxX).toBeLessThan(bounds.maxX + 0.05)
      expect(detail.minX).toBeGreaterThan(bounds.minX - 0.05)
      expect(detail.maxY).toBeLessThan(bounds.maxY + 0.05)
      expect(detail.minY).toBeGreaterThan(bounds.minY - 0.05)
    }
  })
})
