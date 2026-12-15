import { describe, expect, it } from 'vitest'
import { initialTokenDesign } from '../../src/domain/token-design'
import { profilePoints } from '../../src/geometry/profiles'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

describe('square corner radius', () => {
  it('keeps a sharp square at radius 0 and rounds the corners otherwise', () => {
    expect(profilePoints('square', 32, 32, 0)).toHaveLength(4)
    const rounded = profilePoints('square', 32, 32, 8)
    expect(rounded.length).toBeGreaterThan(4)
    expect(rounded.some(([x, y]) => Math.hypot(x - 16, y - 16) < 1)).toBe(false)
    expect(rounded.some(([x, y]) => Math.abs(y - 16) < 0.2 && Math.abs(x) <= 8)).toBe(true)
  })

  it('reduces the ring corner by the same inset', () => {
    const inset = 1.9
    const inner = profilePoints('square', 32 - inset * 2, 32 - inset * 2, 8 - inset)
    const half = (32 - inset * 2) / 2
    expect(inner.some(([x, y]) => Math.hypot(x - half, y - half) < 0.5)).toBe(false)
    expect(inner.some(([x, y]) => Math.abs(y - half) < 0.2)).toBe(true)
  })

  it('keeps the outer size of a rounded rectangle', async () => {
    const solids = await buildToken({
      ...initialTokenDesign,
      widthMm: 48,
      heightMm: 24,
      cornerRadiusMm: 6,
    })
    const bounds = geometryBounds(solids.base)
    expect(bounds.maxX - bounds.minX).toBeCloseTo(48, 0)
    expect(bounds.maxY - bounds.minY).toBeCloseTo(24, 0)
  })
})
