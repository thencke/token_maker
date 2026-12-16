import { describe, expect, it } from 'vitest'
import { announcedHeight, initialTokenDesign } from '../../src/domain/token-design'

describe('initial token design', () => {
  it('starts from the reference defaults', () => {
    expect(initialTokenDesign.shape).toBe('square')
    expect(initialTokenDesign.widthMm).toBe(32)
    expect(initialTokenDesign.heightMm).toBe(32)
    expect(initialTokenDesign.thicknessMm).toBe(3)
    expect(initialTokenDesign.mirror).toBe(false)
    expect(initialTokenDesign.activeFace).toBe('principal')
    expect(initialTokenDesign.principal.elements[0]?.content).toEqual({ kind: 'text', label: '+10', font: 'sans', fontSizeMm: 6 })
    expect(initialTokenDesign.principal.elements[0]?.contentPaddingMm).toBe(4)
    expect(initialTokenDesign.principal.elements[0]?.offsetXmm).toBe(0)
    expect(initialTokenDesign.principal.elements[0]?.offsetYmm).toBe(0)
    expect(initialTokenDesign.principal.ring).toEqual({ enabled: true, widthMm: 1.9, insetMm: 0 })
    expect(initialTokenDesign.principal.featureStyle).toBe('flush')
    expect(initialTokenDesign.principal.detailHeightMm).toBe(0.8)
    expect(initialTokenDesign.opposite.elements).toEqual([])
    expect(initialTokenDesign.opposite.featureStyle).toBe('flush')
    expect(initialTokenDesign.opposite.ring.enabled).toBe(false)
    expect(initialTokenDesign.baseColor).toEqual({ name: 'Black', hex: '#000000' })
    expect(initialTokenDesign.detailColor).toEqual({ name: 'Jade White', hex: '#FFFFFF' })
    expect(announcedHeight(initialTokenDesign)).toBe(3)
  })
})
