import { describe, expect, it } from 'vitest'
import { initialTokenDesign } from '../../src/domain/token-design'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

describe('two face style', () => {
  it('changes the detail when only the principal face has a ring', async () => {
    const ringed = await buildToken(initialTokenDesign)
    const bare = await buildToken({
      ...initialTokenDesign,
      principal: { ...initialTokenDesign.principal, ring: { ...initialTokenDesign.principal.ring, enabled: false } },
    })
    expect(ringed.detail.getAttribute('position').count).toBeGreaterThan(bare.detail.getAttribute('position').count)
  })

  it('adds only the opposite relief and still seats the piece on Z 0', async () => {
    const solids = await buildToken({
      ...initialTokenDesign,
      thicknessMm: 3,
      principal: { ...initialTokenDesign.principal, featureStyle: 'flush' },
      opposite: {
        ...initialTokenDesign.opposite,
        content: { kind: 'icon', icon: 'star', emoji: '' },
        ring: { ...initialTokenDesign.opposite.ring, enabled: false },
        featureStyle: 'raised',
        detailHeightMm: 0.8,
      },
    })
    const bounds = geometryBounds(solids.union)
    expect(bounds.minZ).toBeCloseTo(0, 2)
    expect(bounds.maxZ - bounds.minZ).toBeCloseTo(3.8, 1)
  })

  it('builds both engraved faces on the minimum thickness', async () => {
    const text = { kind: 'text' as const, label: '+1', font: 'sans' as const }
    const solids = await buildToken({
      ...initialTokenDesign,
      thicknessMm: 1.6,
      principal: { ...initialTokenDesign.principal, content: text, featureStyle: 'engraved', detailHeightMm: 1.2 },
      opposite: {
        ...initialTokenDesign.opposite,
        content: text,
        ring: { ...initialTokenDesign.opposite.ring, enabled: false },
        featureStyle: 'engraved',
        detailHeightMm: 1.2,
      },
    })
    expect(solids.base.getAttribute('position').count).toBeGreaterThan(0)
    expect(geometryBounds(solids.union).maxZ - geometryBounds(solids.union).minZ).toBeCloseTo(1.6, 1)
  })
})
