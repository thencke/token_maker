import {
  clampTextFontSizeMm,
  defaultTextFontSizeMm,
  detailHeights,
  faceSides,
  featureStyles,
  iconNames,
  maxElementsPerFace,
  shapes,
  textFonts,
  type Content,
  type DetailHeight,
  type FaceDesign,
  type FaceElement,
  type FaceSide,
  type FeatureStyle,
  type FilamentColor,
  type IconName,
  type QrPayload,
  type RemoteFont,
  type Ring,
  type Shape,
  type TextFont,
  type TokenDesign,
} from './token-design'

export function parseTokenDesign(raw: unknown): TokenDesign | null {
  if (!isRecord(raw)) return null
  const shape = parseShape(raw.shape)
  const widthMm = parseFiniteNumber(raw.widthMm)
  const heightMm = parseFiniteNumber(raw.heightMm)
  const cornerRadiusMm = parseFiniteNumber(raw.cornerRadiusMm)
  const thicknessMm = parseFiniteNumber(raw.thicknessMm)
  const baseColor = parseFilamentColor(raw.baseColor)
  const detailColor = parseFilamentColor(raw.detailColor)
  const mirror = typeof raw.mirror === 'boolean' ? raw.mirror : null
  const activeFace = parseFaceSide(raw.activeFace)
  const principal = parseFaceDesign(raw.principal)
  const opposite = parseFaceDesign(raw.opposite)
  if (
    shape === null ||
    widthMm === null ||
    heightMm === null ||
    cornerRadiusMm === null ||
    thicknessMm === null ||
    baseColor === null ||
    detailColor === null ||
    mirror === null ||
    activeFace === null ||
    principal === null ||
    opposite === null
  ) {
    return null
  }
  return {
    shape,
    widthMm,
    heightMm,
    cornerRadiusMm,
    thicknessMm,
    baseColor,
    detailColor,
    mirror,
    activeFace,
    principal,
    opposite,
  }
}

function parseFaceDesign(raw: unknown): FaceDesign | null {
  if (!isRecord(raw)) return null
  if (!Array.isArray(raw.elements) || raw.elements.length > maxElementsPerFace) return null
  const elements: FaceElement[] = []
  for (const item of raw.elements) {
    const element = parseFaceElement(item)
    if (!element) return null
    elements.push(element)
  }
  const activeElementId =
    raw.activeElementId === null
      ? null
      : typeof raw.activeElementId === 'string'
        ? raw.activeElementId
        : undefined
  if (activeElementId === undefined) return null
  if (activeElementId !== null && !elements.some((element) => element.id === activeElementId)) return null
  const ring = parseRing(raw.ring)
  const featureStyle = parseFeatureStyle(raw.featureStyle)
  const detailHeightMm = parseDetailHeight(raw.detailHeightMm)
  if (!ring || !featureStyle || detailHeightMm === null) return null
  return { elements, activeElementId, ring, featureStyle, detailHeightMm }
}

function parseFaceElement(raw: unknown): FaceElement | null {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string' || raw.id.length === 0) return null
  const content = parseContent(raw.content)
  const contentPaddingMm = parseFiniteNumber(raw.contentPaddingMm)
  const offsetXmm = parseFiniteNumber(raw.offsetXmm)
  const offsetYmm = parseFiniteNumber(raw.offsetYmm)
  const scaleX = parseFiniteNumber(raw.scaleX)
  const scaleY = parseFiniteNumber(raw.scaleY)
  if (
    !content ||
    contentPaddingMm === null ||
    offsetXmm === null ||
    offsetYmm === null ||
    scaleX === null ||
    scaleY === null
  ) {
    return null
  }
  const isText = content.kind === 'text'
  return {
    id: raw.id,
    content,
    contentPaddingMm,
    offsetXmm,
    offsetYmm,
    scaleX: isText ? 1 : scaleX,
    scaleY: isText ? 1 : scaleY,
  }
}

function parseContent(raw: unknown): Content | null {
  if (!isRecord(raw) || typeof raw.kind !== 'string') return null
  switch (raw.kind) {
    case 'text': {
      if (typeof raw.label !== 'string') return null
      const font = parseTextFont(raw.font)
      if (!font) return null
      const remoteFont = raw.remoteFont === undefined ? undefined : parseRemoteFont(raw.remoteFont)
      if (raw.remoteFont !== undefined && !remoteFont) return null
      const fontSizeMm =
        raw.fontSizeMm === undefined || raw.fontSizeMm === null
          ? defaultTextFontSizeMm
          : clampTextFontSizeMm(typeof raw.fontSizeMm === 'number' ? raw.fontSizeMm : Number.NaN)
      const base = { kind: 'text' as const, label: raw.label, font, fontSizeMm }
      return remoteFont ? { ...base, remoteFont } : base
    }
    case 'icon': {
      const icon = parseIconName(raw.icon)
      if (!icon || typeof raw.emoji !== 'string') return null
      return { kind: 'icon', icon, emoji: raw.emoji }
    }
    case 'qr': {
      const payload = parseQrPayload(raw.payload)
      if (!payload || typeof raw.caption !== 'string') return null
      const quietZoneModules = raw.quietZoneModules === 2 || raw.quietZoneModules === 4 ? raw.quietZoneModules : null
      if (quietZoneModules === null) return null
      return { kind: 'qr', payload, caption: raw.caption, quietZoneModules }
    }
    case 'svg': {
      if (typeof raw.fileName !== 'string' || typeof raw.svgText !== 'string') return null
      return { kind: 'svg', fileName: raw.fileName, svgText: raw.svgText }
    }
    default:
      return null
  }
}

function parseQrPayload(raw: unknown): QrPayload | null {
  if (!isRecord(raw) || typeof raw.type !== 'string') return null
  switch (raw.type) {
    case 'link':
      return typeof raw.url === 'string' ? { type: 'link', url: raw.url } : null
    case 'wifi': {
      if (typeof raw.ssid !== 'string' || typeof raw.password !== 'string' || typeof raw.hidden !== 'boolean') return null
      if (raw.security !== 'WPA' && raw.security !== 'WEP' && raw.security !== 'nopass') return null
      return {
        type: 'wifi',
        ssid: raw.ssid,
        security: raw.security,
        password: raw.password,
        hidden: raw.hidden,
      }
    }
    case 'contact': {
      if (
        typeof raw.name !== 'string' ||
        typeof raw.company !== 'string' ||
        typeof raw.phone !== 'string' ||
        typeof raw.email !== 'string' ||
        typeof raw.website !== 'string'
      ) {
        return null
      }
      return {
        type: 'contact',
        name: raw.name,
        company: raw.company,
        phone: raw.phone,
        email: raw.email,
        website: raw.website,
      }
    }
    default:
      return null
  }
}

function parseRemoteFont(raw: unknown): RemoteFont | null {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string' || typeof raw.family !== 'string' || typeof raw.weight !== 'number') return null
  if (raw.style !== 'normal' && raw.style !== 'italic') return null
  if (!Number.isFinite(raw.weight)) return null
  return { id: raw.id, family: raw.family, style: raw.style, weight: raw.weight }
}

function parseRing(raw: unknown): Ring | null {
  if (!isRecord(raw)) return null
  if (typeof raw.enabled !== 'boolean') return null
  const widthMm = parseFiniteNumber(raw.widthMm)
  const insetMm = parseFiniteNumber(raw.insetMm)
  if (widthMm === null || insetMm === null) return null
  return { enabled: raw.enabled, widthMm, insetMm }
}

function parseFilamentColor(raw: unknown): FilamentColor | null {
  if (!isRecord(raw)) return null
  if (typeof raw.name !== 'string' || typeof raw.hex !== 'string') return null
  return { name: raw.name, hex: raw.hex }
}

function parseShape(raw: unknown): Shape | null {
  return typeof raw === 'string' && (shapes as readonly string[]).includes(raw) ? (raw as Shape) : null
}

function parseFaceSide(raw: unknown): FaceSide | null {
  return typeof raw === 'string' && (faceSides as readonly string[]).includes(raw) ? (raw as FaceSide) : null
}

function parseFeatureStyle(raw: unknown): FeatureStyle | null {
  return typeof raw === 'string' && (featureStyles as readonly string[]).includes(raw) ? (raw as FeatureStyle) : null
}

function parseDetailHeight(raw: unknown): DetailHeight | null {
  return typeof raw === 'number' && (detailHeights as readonly number[]).includes(raw) ? (raw as DetailHeight) : null
}

function parseTextFont(raw: unknown): TextFont | null {
  return typeof raw === 'string' && (textFonts as readonly string[]).includes(raw) ? (raw as TextFont) : null
}

function parseIconName(raw: unknown): IconName | null {
  return typeof raw === 'string' && (iconNames as readonly string[]).includes(raw) ? (raw as IconName) : null
}

function parseFiniteNumber(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
