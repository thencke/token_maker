import { describe, expect, it } from 'vitest'
import { parseTokenDesign } from '../../src/domain/preset-parse'
import {
  clampTextFontSizeMm,
  createDefaultTokenDesign,
  defaultTextFontSizeMm,
  maxTextFontSizeMm,
  minTextFontSizeMm,
} from '../../src/domain/token-design'

describe('text font size domain', () => {
  it('clamps fontSizeMm to [2, 20] and defaults non-finite values', () => {
    expect(clampTextFontSizeMm(6)).toBe(6)
    expect(clampTextFontSizeMm(1)).toBe(minTextFontSizeMm)
    expect(clampTextFontSizeMm(25)).toBe(maxTextFontSizeMm)
    expect(clampTextFontSizeMm(Number.NaN)).toBe(defaultTextFontSizeMm)
    expect(clampTextFontSizeMm(Number.POSITIVE_INFINITY)).toBe(defaultTextFontSizeMm)
  })

  it('migrates legacy text without fontSizeMm and resets text scale to 1', () => {
    const design = createDefaultTokenDesign()
    const legacy = JSON.parse(JSON.stringify(design)) as Record<string, unknown>
    const principal = legacy.principal as {
      elements: Array<{ content: Record<string, unknown>; scaleX: number; scaleY: number; offsetXmm: number }>
    }
    delete principal.elements[0].content.fontSizeMm
    principal.elements[0].scaleX = 1.8
    principal.elements[0].scaleY = 1.4
    principal.elements[0].offsetXmm = 2.5

    const parsed = parseTokenDesign(legacy)
    expect(parsed).not.toBeNull()
    const element = parsed!.principal.elements[0]
    expect(element.content).toMatchObject({ kind: 'text', fontSizeMm: 6 })
    expect(element.scaleX).toBe(1)
    expect(element.scaleY).toBe(1)
    expect(element.offsetXmm).toBe(2.5)
  })
})
