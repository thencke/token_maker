import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement, type Content, type TokenDesign } from '../../src/domain/token-design'
import { mirrorPointsX } from '../../src/geometry/profiles'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

function piece(opposite: Content): TokenDesign {
  return {
    ...initialTokenDesign,
    principal: withSoleElement(
      { ...initialTokenDesign.principal, featureStyle: 'raised' },
      { content: { kind: 'text', label: '+5', font: 'sans', fontSizeMm: 6 } },
    ),
    opposite: withSoleElement(
      { ...initialTokenDesign.opposite, featureStyle: 'raised', detailHeightMm: 0.8 },
      { content: opposite },
    ),
  }
}

describe('two face content', () => {
  it('mirrors opposite contours in X', () => {
    expect(mirrorPointsX([[[1, 2], [3, 4]]])).toEqual([[[-1, 2], [-3, 4]]])
  })

  it('puts +5 and a star on opposite faces and keeps the bed at Z 0', async () => {
    const withStar = await buildToken(piece({ kind: 'icon', icon: 'star', emoji: '' }))
    const plain = await buildToken(piece({ kind: 'text', label: '', font: 'sans', fontSizeMm: 6 }))
    expect(geometryBounds(withStar.detail).maxZ - geometryBounds(withStar.detail).minZ).toBeGreaterThan(
      geometryBounds(plain.detail).maxZ - geometryBounds(plain.detail).minZ,
    )
    expect(geometryBounds(withStar.union).minZ).toBeCloseTo(0, 2)
    expect(geometryBounds(plain.union).maxZ - geometryBounds(plain.union).minZ).toBeCloseTo(3.8, 1)
  })
})
