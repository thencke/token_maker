import { describe, expect, it } from 'vitest'
import { filamentByHex } from '../../src/domain/filament-catalog'
import { faceQrBlockers, evaluateQr } from '../../src/domain/qr-preflight'
import { initialTokenDesign, withSoleElement } from '../../src/domain/token-design'

function qrPiece(scaleX: number, scaleY: number) {
  return {
    ...initialTokenDesign,
    widthMm: 80,
    heightMm: 80,
    baseColor: filamentByHex('#FFFFFF') ?? initialTokenDesign.baseColor,
    detailColor: filamentByHex('#000000') ?? initialTokenDesign.detailColor,
    principal: withSoleElement(
      { ...initialTokenDesign.principal, ring: { ...initialTokenDesign.principal.ring, widthMm: 1 } },
      {
        scaleX,
        scaleY,
        contentPaddingMm: 2,
        content: { kind: 'qr' as const, payload: { type: 'link' as const, url: 'https://example.com' }, caption: '', quietZoneModules: 4 as const },
      },
    ),
  }
}

describe('qr scale', () => {
  it('blocks a code that was readable before both scales drop to 0.2', () => {
    const ready = evaluateQr(qrPiece(1, 1))
    const shrunk = qrPiece(0.2, 0.2)
    expect(ready.canExport).toBe(true)
    expect(evaluateQr(shrunk).canExport).toBe(false)
    expect(evaluateQr(shrunk).moduleSizeMm ?? 1).toBeLessThan(ready.moduleSizeMm ?? 0)
    expect(faceQrBlockers(shrunk, 'principal').join(' ')).toContain('Face principal, elemento 1')
  })
})
