import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement } from '../../src/domain/token-design'
import { displayContours, type DisplayFont } from '../../src/geometry/display-fonts'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'
import type { Vec2 } from '../../src/geometry/profiles'

const displayFonts: DisplayFont[] = ['lobster', 'luckiest-guy', 'margarine', 'uncial-antiqua']

function aspect(contours: Vec2[][]): number {
  const points = contours.flat()
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
}

describe('display fonts', () => {
  it('draws the token character set with a distinct outline for each face', async () => {
    const label = 'Ag+1?'
    const aspects = await Promise.all(displayFonts.map(async (font) => aspect(await displayContours(label, font))))
    for (const value of aspects) expect(value).toBeGreaterThan(0.2)
    expect(new Set(aspects.map((value) => value.toFixed(2))).size).toBe(displayFonts.length)
  })

  it('builds a raised token for each display font', async () => {
    for (const font of displayFonts) {
      const solids = await buildToken({
        ...initialTokenDesign,
        principal: withSoleElement(
          { ...initialTokenDesign.principal, featureStyle: 'raised' },
          { content: { kind: 'text', label: 'A1', font, fontSizeMm: 6 } },
        ),
      })
      expect(geometryBounds(solids.detail).maxZ).toBeGreaterThan(initialTokenDesign.thicknessMm)
    }
  })
})