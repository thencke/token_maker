import { describe, expect, it } from 'vitest'
import { announcedHeight, initialTokenDesign, inwardPocketMm, type TokenDesign } from '../../src/domain/token-design'

function withFaces(principal: Partial<TokenDesign['principal']>, opposite: Partial<TokenDesign['opposite']> = {}, piece: Partial<TokenDesign> = {}): TokenDesign {
  return {
    ...initialTokenDesign,
    ...piece,
    principal: { ...initialTokenDesign.principal, ...principal },
    opposite: { ...initialTokenDesign.opposite, ...opposite },
  }
}

describe('face fit', () => {
  it('keeps a 1.2 mm pocket when only one face cuts inward', () => {
    const design = withFaces({ featureStyle: 'engraved', detailHeightMm: 1.2 }, {}, { thicknessMm: 1.6 })
    expect(inwardPocketMm(design, 'principal')).toBeCloseTo(1.2)
    expect(inwardPocketMm(design, 'opposite')).toBe(0)
  })

  it('splits the 0.4 mm web when both faces cut inward', () => {
    const text = { kind: 'text' as const, label: '+1', font: 'sans' as const }
    const design = withFaces(
      { featureStyle: 'engraved', detailHeightMm: 1.2, content: text },
      { featureStyle: 'engraved', detailHeightMm: 1.2, content: text },
      { thicknessMm: 1.6 },
    )
    expect(inwardPocketMm(design, 'principal')).toBeCloseTo(0.6)
    expect(inwardPocketMm(design, 'opposite')).toBeCloseTo(0.6)
  })

  it('gives raised faces no pocket and sums only real relief', () => {
    expect(announcedHeight(initialTokenDesign)).toBe(3.8)
    const oneRelief = withFaces(
      { featureStyle: 'flush' },
      { content: { kind: 'icon', icon: 'star', emoji: '' }, featureStyle: 'raised', detailHeightMm: 0.8 },
    )
    expect(announcedHeight(oneRelief)).toBeCloseTo(initialTokenDesign.thicknessMm + 0.8)
    expect(inwardPocketMm(oneRelief, 'opposite')).toBe(0)
    const both = withFaces(
      { featureStyle: 'raised', detailHeightMm: 0.8 },
      { content: { kind: 'text', label: '+5', font: 'sans' }, featureStyle: 'raised', detailHeightMm: 0.8 },
    )
    expect(announcedHeight(both)).toBe(4.6)
  })
})
