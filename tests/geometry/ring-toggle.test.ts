import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement, type TokenDesign } from '../../src/domain/token-design'
import { buildToken } from '../../src/geometry/token-solids'

function design(ring: boolean, label: string): TokenDesign {
  return {
    ...initialTokenDesign,
    shape: 'circle',
    principal: withSoleElement(
      {
        ...initialTokenDesign.principal,
        ring: { ...initialTokenDesign.principal.ring, enabled: ring },
      },
      { content: { kind: 'text', label, font: 'sans', fontSizeMm: 6 } },
    ),
  }
}

describe('ring toggle', () => {
  it('keeps the body and the text when the ring is off', async () => {
    const off = await buildToken(design(false, '+50'))
    expect(off.base.getAttribute('position').count).toBeGreaterThan(0)
    expect(off.detail.getAttribute('position').count).toBeGreaterThan(0)
    const on = await buildToken(design(true, '+50'))
    expect(on.detail.getAttribute('position').count).toBeGreaterThan(off.detail.getAttribute('position').count)
  })

  it('still returns a body when the label and the ring are empty', async () => {
    const solids = await buildToken(design(false, ''))
    expect(solids.base.getAttribute('position').count).toBeGreaterThan(0)
    expect(solids.detail.getAttribute('position').count).toBe(0)
  })
})
