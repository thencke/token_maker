import { describe, expect, it } from 'vitest'
import { cloneTokenDesign, designEquals } from '../../src/domain/design-equality'
import { createDefaultTokenDesign } from '../../src/domain/token-design'

describe('design equality', () => {
  it('treats deep clones as equal and independent', () => {
    const original = createDefaultTokenDesign()
    const clone = cloneTokenDesign(original)
    expect(designEquals(original, clone)).toBe(true)
    clone.thicknessMm = 4
    expect(designEquals(original, clone)).toBe(false)
    expect(original.thicknessMm).toBe(3)
  })

  it('detects nested content changes', () => {
    const a = createDefaultTokenDesign()
    const b = cloneTokenDesign(a)
    const text = b.principal.elements[0].content
    if (text.kind !== 'text') throw new Error('expected text')
    text.label = '+20'
    expect(designEquals(a, b)).toBe(false)
  })
})
