import { describe, expect, it } from 'vitest'
import { filamentByHex } from '../../src/domain/filament-catalog'
import { evaluateQr } from '../../src/domain/qr-preflight'
import { initialTokenDesign, withSoleElement, type TokenDesign } from '../../src/domain/token-design'

function design(widthMm: number, heightMm: number): TokenDesign {
  return {
    ...initialTokenDesign,
    widthMm,
    heightMm,
    baseColor: filamentByHex('#FFFFFF') ?? initialTokenDesign.baseColor,
    detailColor: filamentByHex('#000000') ?? initialTokenDesign.detailColor,
    principal: withSoleElement(
      {
        ...initialTokenDesign.principal,
        ring: { ...initialTokenDesign.principal.ring, widthMm: 1 },
      },
      {
        contentPaddingMm: 2,
        content: {
          kind: 'qr',
          payload: { type: 'link', url: 'https://example.com' },
          caption: '',
          quietZoneModules: 4,
        },
      },
    ),
  }
}

describe('qr on a rectangular face', () => {
  it('uses the shorter usable side and suggests only that axis up to 250 mm', () => {
    const flat = evaluateQr(design(80, 18))
    const square = evaluateQr(design(80, 80))
    expect(flat.moduleSizeMm ?? 0).toBeLessThan(square.moduleSizeMm ?? 0)
    expect(flat.canExport).toBe(false)
    expect(flat.minimumWidthMm).toBeNull()
    expect(flat.minimumHeightMm).not.toBeNull()
    expect(flat.minimumHeightMm ?? 0).toBeLessThanOrEqual(250)
    const tooBig = evaluateQr({
      ...design(18, 18),
      principal: withSoleElement(design(18, 18).principal, {
        content: {
          kind: 'qr',
          payload: { type: 'link', url: `https://example.com/${'a'.repeat(180)}` },
          caption: '',
          quietZoneModules: 4,
        },
      }),
    })
    if ((tooBig.minimumWidthMm ?? 0) > 250) expect(tooBig.minimumWidthMm).toBeNull()
  })
})
