import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { initialTokenDesign, withSoleElement, type RemoteFont } from '../../src/domain/token-design'
import { contentContours } from '../../src/geometry/content-shapes'
import { loadSansFont, mixedContours, sansContours } from '../../src/geometry/display-fonts'
import { clearGoogleFontCache } from '../../src/geometry/google-fonts'
import { printWarning } from '../../src/geometry/print-metrics'
import type { Vec2 } from '../../src/geometry/profiles'
import { buildToken } from '../../src/geometry/token-solids'

const remote: RemoteFont = { id: 'archivo-black', family: 'Archivo Black', style: 'normal', weight: 400 }
const archivo = readFileSync('src/assets/fonts/ArchivoBlack-Regular.ttf')

function aspect(contours: Vec2[][]): number {
  const points = contours.flat()
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
}

afterEach(() => {
  clearGoogleFontCache()
  vi.unstubAllGlobals()
})

describe('remote text', () => {
  it('draws a fetched family and falls back to sans for a missing character', async () => {
    vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/fonts/archivo-black')) {
        return new Response(
          JSON.stringify({
            variants: { '400': { normal: { latin: { url: { ttf: 'https://fonts.test/archivo.ttf' } } } } },
          }),
        )
      }
      if (url.endsWith('/archivo.ttf')) return new Response(archivo)
      throw new Error(url)
    })
    const remoteContours = await contentContours(
      { kind: 'text', label: 'Ação +10', font: 'sans', fontSizeMm: 6, remoteFont: remote },
      30,
      30,
    )
    const sans = await sansContours('Ação +10', 6)
    expect(aspect(remoteContours).toFixed(2)).not.toBe(aspect(sans).toFixed(2))

    const buffer = archivo.buffer.slice(archivo.byteOffset, archivo.byteOffset + archivo.byteLength)
    const primary = opentype.parse(buffer)
    const original = primary.charToGlyph.bind(primary)
    primary.charToGlyph = (character: string) => original(character === 'ã' ? '\u0000' : character)
    const fallback = mixedContours(primary, await loadSansFont(), 'ã', 6)
    expect(fallback.length).toBeGreaterThan(0)
  })

  it('warns about a thin stroke and still builds the solid', async () => {
    expect(printWarning('Face principal', 1, { strokeMm: 0.2, counterMm: null, islandMm: null })).toBe(
      'Face principal, elemento 1: o traço fica fino para impressão',
    )
    vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/fonts/archivo-black')) {
        return new Response(
          JSON.stringify({
            variants: { '400': { normal: { latin: { url: { ttf: 'https://fonts.test/archivo.ttf' } } } } },
          }),
        )
      }
      if (url.endsWith('/archivo.ttf')) return new Response(archivo)
      throw new Error(url)
    })
    const solids = await buildToken({
      ...initialTokenDesign,
      principal: withSoleElement(initialTokenDesign.principal, {
        content: { kind: 'text', label: 'A', font: 'sans', fontSizeMm: 6, remoteFont: remote },
      }),
    })
    expect(solids.union.getAttribute('position')?.count).toBeGreaterThan(0)
  })
})
