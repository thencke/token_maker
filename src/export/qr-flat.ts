import QRCode from 'qrcode'
import type { FaceElement, TokenDesign } from '../domain/token-design'
import { encodeQrPayload } from '../domain/qr-preflight'

export async function qrSvg(design: TokenDesign, element: FaceElement): Promise<string | null> {
  const text = qrText(element)
  if (!text || element.content.kind !== 'qr') return null
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: element.content.quietZoneModules,
    color: { dark: design.detailColor.hex, light: design.baseColor.hex },
  })
}

export async function qrPng(design: TokenDesign, element: FaceElement): Promise<Blob | null> {
  const text = qrText(element)
  if (!text || element.content.kind !== 'qr') return null
  const dataUrl = await QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: element.content.quietZoneModules,
    width: 512,
    color: { dark: design.detailColor.hex, light: design.baseColor.hex },
  })
  const response = await fetch(dataUrl)
  return response.blob()
}

function qrText(element: FaceElement): string | null {
  if (element.content.kind !== 'qr') return null
  const encoded = encodeQrPayload(element.content.payload)
  return encoded.error ? null : encoded.text
}
