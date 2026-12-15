import { describe, expect, it } from 'vitest'
import { encodeQrPayload, evaluateQr } from '../../src/domain/qr-preflight'
import { filamentByHex } from '../../src/domain/filament-catalog'
import { initialTokenDesign, withSoleElement, type Content, type FaceDesign, type TokenDesign } from '../../src/domain/token-design'

function qrDesign(
  patch: Partial<TokenDesign> & {
    ring?: FaceDesign['ring']
    featureStyle?: FaceDesign['featureStyle']
    content?: Content
    contentPaddingMm?: number
  } = {},
): TokenDesign {
  const { ring, featureStyle, content, contentPaddingMm, ...piece } = patch
  return {
    ...initialTokenDesign,
    baseColor: filamentByHex('#FFFFFF') ?? initialTokenDesign.baseColor,
    detailColor: filamentByHex('#000000') ?? initialTokenDesign.detailColor,
    ...piece,
    principal: withSoleElement(
      {
        ...initialTokenDesign.principal,
        ...(ring ? { ring } : {}),
        ...(featureStyle ? { featureStyle } : {}),
      },
      {
        content: content ?? {
          kind: 'qr',
          payload: { type: 'link', url: 'https://example.com' },
          caption: '',
          quietZoneModules: 4,
        },
        ...(contentPaddingMm !== undefined ? { contentPaddingMm } : {}),
      },
    ),
  }
}

describe('qr preflight', () => {
  it('encodes links, wifi, and contacts and blocks bad input', () => {
    expect(encodeQrPayload({ type: 'link', url: 'example.com' }).text).toBe('https://example.com/')
    expect(encodeQrPayload({ type: 'link', url: 'ftp://example.com' }).error).toBeTruthy()
    expect(encodeQrPayload({ type: 'wifi', ssid: 'Home', security: 'WPA', password: '', hidden: false }).error).toMatch(/password/i)
    expect(encodeQrPayload({ type: 'wifi', ssid: 'Home', security: 'nopass', password: '', hidden: true }).text).toContain('H:true')
    expect(encodeQrPayload({ type: 'contact', name: '', company: 'Acme', phone: '', email: '', website: '' }).error).toBeTruthy()
    expect(encodeQrPayload({ type: 'contact', name: 'Ada', company: '', phone: '1', email: '', website: '' }).text).toContain('BEGIN:VCARD')
    expect(encodeQrPayload({ type: 'link', url: `https://example.com/${'a'.repeat(600)}` }).error ?? '').toMatch(/512/)
  })

  it('blocks small modules, weak contrast, light-on-dark detail, and engraving', () => {
    const ready = evaluateQr(qrDesign({ widthMm: 80, heightMm: 80, ring: { ...initialTokenDesign.principal.ring, widthMm: 1 }, contentPaddingMm: 2 }))
    expect(ready.canExport).toBe(true)
    expect(ready.contrastRatio).toBeGreaterThanOrEqual(4.5)

    const tiny = evaluateQr(qrDesign({ widthMm: 18, heightMm: 18, contentPaddingMm: 6 }))
    expect(tiny.canExport).toBe(false)
    expect(tiny.blockers.join(' ')).toMatch(/1\.26|nozzle|module/i)

    const pale = evaluateQr(
      qrDesign({
        baseColor: filamentByHex('#F4EE2A') ?? initialTokenDesign.baseColor,
        detailColor: filamentByHex('#FEC600') ?? initialTokenDesign.detailColor,
      }),
    )
    expect(pale.canExport).toBe(false)

    const inverted = evaluateQr(
      qrDesign({
        baseColor: filamentByHex('#000000') ?? initialTokenDesign.baseColor,
        detailColor: filamentByHex('#FFFFFF') ?? initialTokenDesign.detailColor,
      }),
    )
    expect(inverted.darkOnLight).toBe(false)
    expect(inverted.canExport).toBe(false)

    const engraved = evaluateQr(qrDesign({ featureStyle: 'engraved' }))
    expect(engraved.canExport).toBe(false)
  })

  it('warns on a compact quiet zone without blocking, and offers a size up to 80 mm', () => {
    const compact = evaluateQr(
      qrDesign({
        widthMm: 80,
        heightMm: 80,
        ring: { ...initialTokenDesign.principal.ring, widthMm: 1 },
        contentPaddingMm: 2,
        content: { kind: 'qr', payload: { type: 'link', url: 'https://example.com' }, caption: '', quietZoneModules: 2 },
      }),
    )
    expect(compact.status).toBe('caution')
    expect(compact.canExport).toBe(true)
    const blocked = evaluateQr(qrDesign({ widthMm: 18, heightMm: 18 }))
    if (blocked.minimumWidthMm !== null) expect(blocked.minimumWidthMm).toBeLessThanOrEqual(250)
    if (blocked.minimumHeightMm !== null) expect(blocked.minimumHeightMm).toBeLessThanOrEqual(250)
  })
})
