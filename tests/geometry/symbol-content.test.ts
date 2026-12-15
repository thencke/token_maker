import { describe, expect, it } from 'vitest'
import { iconNames, initialTokenDesign, withSoleElement } from '../../src/domain/token-design'
import { singleEmoji } from '../../src/geometry/emoji'
import { sanitizeSvg } from '../../src/geometry/svg-sanitize'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'
import { iconSvgs } from '../../src/geometry/icons'

const filled = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#000"/></svg>'

describe('symbols', () => {
  it('builds each built-in icon', async () => {
    for (const icon of iconNames) {
      const solids = await buildToken({
        ...initialTokenDesign,
        principal: withSoleElement(initialTokenDesign.principal, { content: { kind: 'icon', icon, emoji: '' } }),
      })
      expect(geometryBounds(solids.detail).maxZ).toBeGreaterThan(0)
      expect(iconSvgs[icon]).toContain('<svg')
    }
  })

  it('accepts one emoji and rejects an empty or doubled value', async () => {
    expect(singleEmoji('🙂')).toBe('🙂')
    expect(singleEmoji('🙂🙂')).toBeNull()
    expect(singleEmoji('abc')).toBeNull()
    const solids = await buildToken({
      ...initialTokenDesign,
      principal: withSoleElement(initialTokenDesign.principal, { content: { kind: 'icon', icon: 'star', emoji: '🙂' } }),
    })
    expect(geometryBounds(solids.detail).maxX).toBeGreaterThan(geometryBounds(solids.detail).minX)
  })

  it('accepts a small filled svg and rejects the documented failures', () => {
    expect(sanitizeSvg(filled)).toContain('<rect')
    expect(() => sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><text>Hi</text></svg>')).toThrow(/filled paths/)
    expect(() => sanitizeSvg(`<svg xmlns="http://www.w3.org/2000/svg">${'<rect width="1" height="1" fill="#000"/>'.repeat(65)}</svg>`)).toThrow(/64/)
    const large = filled.replace('</svg>', `<!-- ${'x'.repeat(250_000)} --></svg>`)
    expect(large.length).toBeGreaterThan(200_000)
    expect(sanitizeSvg(large)).toContain('<rect')
    expect(() => sanitizeSvg('<html></html>')).toThrow(/not an SVG/)
  })
})
