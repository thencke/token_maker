import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement } from '../../src/domain/token-design'
import { displayContours, sansContours, type DisplayFont } from '../../src/geometry/display-fonts'
import { measurePrint } from '../../src/geometry/print-metrics'
import type { Vec2 } from '../../src/geometry/profiles'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

const printFonts: DisplayFont[] = ['heavy-sans', 'condensed', 'monospace', 'slab', 'gothic', 'stencil', 'block', 'futuristic']
const comparedFonts = ['sans', 'lobster', 'luckiest-guy', 'margarine', 'uncial-antiqua', ...printFonts] as const
const guaranteed = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-/=/#.,!?:áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ'

function aspect(contours: Vec2[][]): number {
  const points = contours.flat()
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
}

async function letterAtCap(font: DisplayFont, letter: string, capMm: number): Promise<Vec2[][]> {
  const reference = await displayContours('H', font)
  const ys = reference.flat().map((point) => point[1])
  const factor = capMm / (Math.max(...ys) - Math.min(...ys))
  const contours = await displayContours(letter, font)
  return contours.map((ring) => ring.map(([x, y]) => [x * factor, y * factor]))
}

describe('print fonts', () => {
  it('draws the guaranteed characters and keeps every file font distinct', async () => {
    for (const font of printFonts) {
      for (const character of guaranteed) {
        expect((await displayContours(character, font)).length, `${font} ${character}`).toBeGreaterThan(0)
      }
    }
    const aspects = await Promise.all(
      comparedFonts.map(async (font) =>
        aspect(font === 'sans' ? await sansContours('Ação +10') : await displayContours('Ação +10', font)).toFixed(2),
      ),
    )
    expect(new Set(aspects).size).toBe(comparedFonts.length)
  })

  it('builds a raised token with the heavy sans face', async () => {
    const solids = await buildToken({
      ...initialTokenDesign,
      principal: withSoleElement(
        { ...initialTokenDesign.principal, featureStyle: 'raised' },
        { content: { kind: 'text', label: '+10', font: 'heavy-sans' } },
      ),
    })
    expect(geometryBounds(solids.detail).maxZ).toBeGreaterThan(initialTokenDesign.thicknessMm)
  })

  it('keeps stroke, counters, and stencil islands printable at 6 mm', async () => {
    for (const font of printFonts) {
      for (const letter of ['H', 'A', 'O', '8']) {
        const metrics = measurePrint(await letterAtCap(font, letter, 6))
        expect(metrics.strokeMm, `${font} ${letter}`).toBeGreaterThanOrEqual(0.4)
        if (metrics.counterMm != null) expect(metrics.counterMm, `${font} ${letter}`).toBeGreaterThanOrEqual(0.5)
      }
    }
    for (const letter of ['A', 'O']) {
      const metrics = measurePrint(await letterAtCap('stencil', letter, 6))
      expect(metrics.islandMm, letter).toBeGreaterThanOrEqual(0.8)
    }
    const thin = measurePrint([
      [
        [0, 0],
        [0.2, 0],
        [0.2, 2],
        [0, 2],
      ],
    ])
    expect(thin.strokeMm).toBeLessThan(0.4)
    expect(readFileSync('src/assets/fonts/ArchivoBlack-Regular.ttf').byteLength).toBeGreaterThan(1000)
  })
})
