import { describe, expect, it } from 'vitest'
import { faceQrBlockers, evaluateQr } from '../../src/domain/qr-preflight'
import { filamentByHex } from '../../src/domain/filament-catalog'
import { exportFilename } from '../../src/export/filenames'
import { initialTokenDesign, type TokenDesign } from '../../src/domain/token-design'

function piece(oppositePadding: number, principalPadding: number): TokenDesign {
  const qr = {
    kind: 'qr' as const,
    payload: { type: 'link' as const, url: 'https://example.com' },
    caption: '',
    quietZoneModules: 4 as const,
  }
  return {
    ...initialTokenDesign,
    widthMm: 80,
    heightMm: 80,
    baseColor: filamentByHex('#FFFFFF') ?? initialTokenDesign.baseColor,
    detailColor: filamentByHex('#000000') ?? initialTokenDesign.detailColor,
    principal: {
      ...initialTokenDesign.principal,
      featureStyle: 'raised',
      content: qr,
      ring: { ...initialTokenDesign.principal.ring, contentPaddingMm: principalPadding, widthMm: 1 },
    },
    opposite: {
      ...initialTokenDesign.opposite,
      featureStyle: 'raised',
      content: qr,
      ring: { ...initialTokenDesign.opposite.ring, enabled: true, contentPaddingMm: oppositePadding, widthMm: 1 },
    },
  }
}

describe('qr per face', () => {
  it('measures the module from the face padding and names the blocked face', () => {
    const design = piece(2, 8)
    const opposite = evaluateQr(design, design.opposite)
    const principal = evaluateQr(design, design.principal)
    expect(opposite.moduleSizeMm).not.toBe(principal.moduleSizeMm)
    expect(opposite.moduleSizeMm ?? 0).toBeGreaterThan(principal.moduleSizeMm ?? 0)

    const blocked = {
      ...design,
      opposite: {
        ...design.opposite,
        content: { kind: 'qr' as const, payload: { type: 'link' as const, url: '' }, caption: '', quietZoneModules: 4 as const },
      },
    }
    expect(faceQrBlockers(blocked, 'opposite').join(' ')).toMatch(/^Face oposta:/)
    expect(faceQrBlockers(blocked, 'principal')).toEqual([])
    expect(exportFilename(blocked, 'svg', 'opposite')).toContain('token-opposite-')
    expect(exportFilename(blocked, 'png', 'principal')).toContain('token-principal-')
  })
})
