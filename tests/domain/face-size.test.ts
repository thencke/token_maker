import { describe, expect, it } from 'vitest'
import { initialTokenDesign } from '../../src/domain/token-design'
import { commitDesign, isValidSize } from '../../src/domain/validate'

describe('face size validation', () => {
  it('starts at 32 by 32 and accepts 250 while rejecting 17 and 251', () => {
    expect(initialTokenDesign.widthMm).toBe(32)
    expect(initialTokenDesign.heightMm).toBe(32)
    expect(isValidSize(250)).toBe(true)
    expect(isValidSize(17)).toBe(false)
    expect(isValidSize(251)).toBe(false)
    expect(isValidSize(32.5)).toBe(false)
  })

  it('keeps the other axis when one measure is invalid', () => {
    const next = commitDesign(initialTokenDesign, { ...initialTokenDesign, widthMm: 251, heightMm: 40 })
    expect(next.widthMm).toBe(32)
    expect(next.heightMm).toBe(32)
    const valid = commitDesign(initialTokenDesign, { ...initialTokenDesign, heightMm: 250 })
    expect(valid.widthMm).toBe(32)
    expect(valid.heightMm).toBe(250)
  })
})
