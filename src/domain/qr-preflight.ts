import QRCode from 'qrcode'
import { resolvedFace, type FaceDesign, type FaceElement, type FaceSide, type QrPayload, type QrPreflight, type TokenDesign } from './token-design'

const maxPayloadLength = 512
const minimumModuleMm = 1.26
const minimumContrast = 4.5

export function encodeQrPayload(payload: QrPayload): { text: string; error: string | null; label: string } {
  if (payload.type === 'link') {
    const trimmed = payload.url.trim()
    if (!trimmed) return { text: '', error: 'Enter a web address.', label: 'link' }
    const withScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
    try {
      const url = new URL(withScheme)
      if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
        return { text: '', error: 'Enter a valid HTTP or HTTPS address.', label: 'link' }
      }
      return finish(url.toString(), url.hostname)
    } catch {
      return { text: '', error: 'Enter a valid web address.', label: 'link' }
    }
  }

  if (payload.type === 'wifi') {
    const ssid = payload.ssid.trim()
    if (!ssid) return { text: '', error: 'Enter the Wi-Fi network name.', label: 'wifi' }
    if (payload.security !== 'nopass' && !payload.password) {
      return { text: '', error: 'Enter the Wi-Fi password.', label: ssid }
    }
    const password = payload.security === 'nopass' ? '' : payload.password
    const text = `WIFI:T:${payload.security};S:${escapeWifi(ssid)};P:${escapeWifi(password)};H:${payload.hidden ? 'true' : 'false'};;`
    return finish(text, ssid)
  }

  const name = payload.name.trim()
  if (!name) return { text: '', error: 'Enter the contact name.', label: 'contact' }
  if (!payload.phone.trim() && !payload.email.trim() && !payload.website.trim()) {
    return { text: '', error: 'Enter a phone, email, or website.', label: name }
  }
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${escapeVcard(name)}`]
  if (payload.company.trim()) lines.push(`ORG:${escapeVcard(payload.company.trim())}`)
  if (payload.phone.trim()) lines.push(`TEL:${escapeVcard(payload.phone.trim())}`)
  if (payload.email.trim()) lines.push(`EMAIL:${escapeVcard(payload.email.trim())}`)
  if (payload.website.trim()) {
    const website = /^[a-z][a-z\d+.-]*:/i.test(payload.website.trim())
      ? payload.website.trim()
      : `https://${payload.website.trim()}`
    lines.push(`URL:${escapeVcard(website)}`)
  }
  lines.push('END:VCARD')
  return finish(lines.join('\n'), name)
}

function finish(text: string, label: string): { text: string; error: string | null; label: string } {
  if (text.length > maxPayloadLength) {
    return {
      text: '',
      error: 'This content is too dense for a small printed QR code. Shorten it to 512 characters or fewer.',
      label,
    }
  }
  return { text, error: null, label }
}

function escapeWifi(value: string): string {
  return value.replace(/[\\;,:" ]/g, (character) => `\\${character}`)
}

function escapeVcard(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;')
}

export function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export function qrSymbol(text: string): { version: number; modules: number; rows: boolean[][] } | null {
  if (!text) return null
  const symbol = QRCode.create(text, { errorCorrectionLevel: 'M' })
  const size = symbol.modules.size
  const rows = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => Boolean(symbol.modules.get(row, column))),
  )
  return { version: symbol.version, modules: size, rows }
}

export function evaluateQr(
  design: TokenDesign,
  face: FaceDesign = resolvedFace(design, 'principal'),
  element?: FaceElement,
): QrPreflight {
  const empty: QrPreflight = {
    status: 'blocked',
    canExport: false,
    blockers: [],
    cautions: [],
    contrastRatio: 1,
    darkOnLight: false,
    moduleSizeMm: null,
    minimumWidthMm: null,
    minimumHeightMm: null,
  }
  const target = element ?? face.elements.find((item) => item.id === face.activeElementId) ?? face.elements[0]
  if (!target || target.content.kind !== 'qr') return empty

  const encoded = encodeQrPayload(target.content.payload)
  const blockers = encoded.error ? [encoded.error] : []
  const cautions: string[] = []
  const base = relativeLuminance(design.baseColor.hex)
  const detail = relativeLuminance(design.detailColor.hex)
  const contrastRatio = (Math.max(base, detail) + 0.05) / (Math.min(base, detail) + 0.05)
  const darkOnLight = detail < base
  const symbol = encoded.text ? qrSymbol(encoded.text) : null
  const quiet = target.content.quietZoneModules
  const captionScale = target.content.caption.trim() ? 0.82 : 1
  const padding = target.contentPaddingMm
  const usableWidth = Math.max(0.6, design.widthMm - padding * 2)
  const usableHeight = Math.max(0.6, design.heightMm - padding * 2)
  const inner = Math.min(usableWidth, usableHeight)
  const span = symbol ? symbol.modules + quiet * 2 : null
  const fittedSide = inner * captionScale
  const moduleSizeMm = span ? Math.min(fittedSide * target.scaleX, fittedSide * target.scaleY) / span : null
  const minimumWidthMm = span ? suggestedAxis(design.widthMm, usableWidth, span, captionScale, padding) : null
  const minimumHeightMm = span ? suggestedAxis(design.heightMm, usableHeight, span, captionScale, padding) : null

  if (face.featureStyle === 'engraved') {
    blockers.push('Engraved QR codes rely on shadows instead of filament contrast; use Raised or Flush.')
  }
  if (!symbol && !encoded.error) blockers.push('Complete the selected QR content fields.')
  if (moduleSizeMm !== null && moduleSizeMm < minimumModuleMm) {
    blockers.push(`Modules are ${moduleSizeMm.toFixed(3)} mm; the 0.4 mm nozzle minimum is ${minimumModuleMm.toFixed(2)} mm.`)
  }
  if (quiet < 4) {
    cautions.push('The compact two-module quiet zone is below the QR standard; test the printed token with the cameras you expect to use.')
  }
  if (contrastRatio < minimumContrast) {
    blockers.push(`Filament contrast is ${contrastRatio.toFixed(1)}:1; choose a stronger light/dark pair.`)
  }
  if (!darkOnLight) {
    blockers.push('Use a dark QR detail on a lighter base for dependable scanning.')
  }

  return {
    status: blockers.length > 0 ? 'blocked' : cautions.length > 0 ? 'caution' : 'ready',
    canExport: blockers.length === 0 && symbol !== null,
    blockers,
    cautions,
    contrastRatio,
    darkOnLight,
    moduleSizeMm,
    minimumWidthMm,
    minimumHeightMm,
  }
}

function suggestedAxis(
  faceMeasure: number,
  usable: number,
  span: number,
  captionScale: number,
  padding: number,
): number | null {
  if ((usable * captionScale) / span >= minimumModuleMm) return null
  const suggested = Math.ceil((minimumModuleMm * span) / captionScale + padding * 2)
  if (suggested > 250 || suggested <= faceMeasure) return null
  return suggested
}

const faceLabels: Record<FaceSide, string> = {
  principal: 'Face principal',
  opposite: 'Face oposta',
}

export function faceQrBlockers(design: TokenDesign, side: FaceSide): string[] {
  const face = resolvedFace(design, side)
  return face.elements.flatMap((element, index) => {
    if (element.content.kind !== 'qr') return []
    const preflight = evaluateQr(design, face, element)
    if (preflight.canExport) return []
    return preflight.blockers.map((blocker) => `${faceLabels[side]}, elemento ${index + 1}: ${blocker}`)
  })
}
