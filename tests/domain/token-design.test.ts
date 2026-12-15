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
    expect(initialTokenDesign.principal.content).toEqual({ kind: 'text', label: '+10', font: 'sans' })
    expect(initialTokenDesign.principal.ring).toEqual({ enabled: true, widthMm: 1.9, insetMm: 0, contentPaddingMm: 4 })
    expect(initialTokenDesign.principal.featureStyle).toBe('raised')
    expect(initialTokenDesign.principal.detailHeightMm).toBe(0.8)
    expect(initialTokenDesign.opposite.content).toEqual({ kind: 'text', label: '', font: 'sans' })
    expect(initialTokenDesign.opposite.ring.enabled).toBe(false)
    expect(initialTokenDesign.baseColor).toEqual({ name: 'Black', hex: '#000000' })
    expect(initialTokenDesign.detailColor).toEqual({ name: 'Jade White', hex: '#FFFFFF' })
    expect(announcedHeight(initialTokenDesign)).toBe(3.8)
  })
})
