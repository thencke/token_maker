import { describe, expect, it } from 'vitest'
import { parseTokenDesign } from '../../src/domain/preset-parse'
import {
  clampTextFontSizeMm,
  createDefaultTokenDesign,
  defaultTextFontSizeMm,
  initialTokenDesign,
  maxTextFontSizeMm,
  minTextFontSizeMm,
  withSoleElement,
} from '../../src/domain/token-design'
import { fitDesign } from '../../src/geometry/placement'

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

  it('keeps a long text at scale 1 and still shrinks an oversized icon', async () => {
    const text = {
      ...initialTokenDesign,
      principal: withSoleElement(initialTokenDesign.principal, {
        content: {
          kind: 'text',
          label: 'Supercalifragilisticexpialidocious',
          font: 'sans',
          fontSizeMm: 6,
        },
        offsetXmm: 3,
        offsetYmm: -1,
        scaleX: 1,
        scaleY: 1,
      }),
    }
    const fittedText = await fitDesign(text)
    expect(fittedText.principal.elements[0]).toMatchObject({ scaleX: 1, scaleY: 1, offsetXmm: 3, offsetYmm: -1 })

    const icon = {
      ...initialTokenDesign,
      principal: withSoleElement(initialTokenDesign.principal, {
        content: { kind: 'icon', icon: 'star', emoji: '' },
        scaleX: 8,
        scaleY: 8,
      }),
    }
    const fittedIcon = await fitDesign(icon)
    const iconElement = fittedIcon.principal.elements[0]
    expect(iconElement?.scaleX).toBeLessThan(8)
    expect(iconElement?.scaleY).toBeLessThan(8)
  })
})
