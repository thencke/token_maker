import { describe, expect, it } from 'vitest'
import { initialTokenDesign } from '../../src/domain/token-design'
import { isRingValid } from '../../src/domain/validate'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

describe('finish', () => {
  it('rejects a ring that crosses the content', () => {
    expect(isRingValid(initialTokenDesign)).toBe(true)
    expect(
      isRingValid({
        ...initialTokenDesign,
        principal: { ...initialTokenDesign.principal, ring: { ...initialTokenDesign.principal.ring, widthMm: 0.4 } },
      }),
    ).toBe(false)
    expect(
      isRingValid({
        ...initialTokenDesign,
        principal: {
          ...initialTokenDesign.principal,
          ring: { ...initialTokenDesign.principal.ring, enabled: false },
        },
      }),
    ).toBe(true)
  })

  it('adds detail height only when the feature is raised', async () => {
    for (const featureStyle of ['flush', 'engraved'] as const) {
      const solids = await buildToken({
        ...initialTokenDesign,
        principal: { ...initialTokenDesign.principal, featureStyle },
      })
      const bounds = geometryBounds(solids.union)
      expect(bounds.maxZ - bounds.minZ).toBeCloseTo(initialTokenDesign.thicknessMm, 1)
    }
    for (const detailHeightMm of [0.6, 0.8, 1.2] as const) {
      const solids = await buildToken({
        ...initialTokenDesign,
        principal: { ...initialTokenDesign.principal, featureStyle: 'raised', detailHeightMm },
      })
      const bounds = geometryBounds(solids.union)
      expect(bounds.maxZ).toBeCloseTo(initialTokenDesign.thicknessMm + detailHeightMm, 1)
    }
  })
})
