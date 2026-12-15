import QRCode from 'qrcode'
import type { FaceDesign, TokenDesign } from '../domain/token-design'
import { encodeQrPayload } from '../domain/qr-preflight'

export async function qrSvg(design: TokenDesign, face: FaceDesign): Promise<string | null> {
  const text = qrText(face)
  if (!text || face.content.kind !== 'qr') return null
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: face.content.quietZoneModules,
    color: { dark: design.detailColor.hex, light: design.baseColor.hex },
  })
}

export async function qrPng(design: TokenDesign, face: FaceDesign): Promise<Blob | null> {
  const text = qrText(face)
  if (!text || face.content.kind !== 'qr') return null
  const dataUrl = await QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: face.content.quietZoneModules,
    width: 512,
    color: { dark: design.detailColor.hex, light: design.baseColor.hex },
  })
  const response = await fetch(dataUrl)
  return response.blob()
}

function qrText(face: FaceDesign): string | null {
  if (face.content.kind !== 'qr') return null
  const encoded = encodeQrPayload(face.content.payload)
  return encoded.error ? null : encoded.text
}
