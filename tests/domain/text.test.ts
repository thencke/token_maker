import { describe, expect, it } from 'vitest'
import { sanitizeText } from '../../src/domain/validate'
import { initialTokenDesign, withSoleElement } from '../../src/domain/token-design'
import { sansContours } from '../../src/geometry/display-fonts'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'
import type { Vec2 } from '../../src/geometry/profiles'

function bounds(contours: Vec2[][]) {
  const points = contours.flat()
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  return { width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }
}

describe('text characters', () => {
  it('keeps every character in the token text', () => {
    expect(sanitizeText('Ação!', 8)).toBe('Ação!')
    expect(sanitizeText('São Paulo extra', 12)).toBe('São Paulo ex')
  })

  it('draws an accented word on the token', async () => {
    const plain = await sansContours('Acao')
    const accented = await sansContours('Ação')
    expect(accented.length).toBeGreaterThan(0)
    expect(accented).not.toEqual(plain)
    const solids = await buildToken({
      ...initialTokenDesign,
      principal: withSoleElement(
        { ...initialTokenDesign.principal, featureStyle: 'raised' },
        { content: { kind: 'text', label: 'Ação', font: 'sans', fontSizeMm: 6 } },
      ),
    })
    expect(geometryBounds(solids.detail).maxZ).toBeGreaterThan(initialTokenDesign.thicknessMm)
  })

  it('keeps spaces on one line and only breaks on explicit newlines', async () => {
    const spaced = bounds(await sansContours('AA AA AA AA', 12))
    const single = bounds(await sansContours('AAAAAAAA', 12))
    expect(spaced.height).toBeCloseTo(single.height, 1)
    const broken = bounds(await sansContours('AA\nAA\nAA\nAA', 12))
    expect(broken.height).toBeGreaterThan(spaced.height)
    const longWord = bounds(await sansContours('Supercalifragilistic', 8))
    expect(longWord.width).toBeGreaterThan(8)
  })
})
