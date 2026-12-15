export const shapes = [
  'circle',
  'triangle',
  'square',
  'pentagon',
  'hexagon',
  'heptagon',
  'octagon',
] as const

export type Shape = (typeof shapes)[number]

export const featureStyles = ['raised', 'flush', 'engraved'] as const

export type FeatureStyle = (typeof featureStyles)[number]

export const detailHeights = [0.6, 0.8, 1.2] as const

export type DetailHeight = (typeof detailHeights)[number]

export const iconNames = ['star', 'heart', 'shield', 'bolt', 'skull', 'check'] as const

export type IconName = (typeof iconNames)[number]

export interface FilamentColor {
  name: string
  hex: string
}

export interface Ring {
  enabled: boolean
  widthMm: number
  insetMm: number
  contentPaddingMm: number
}

export const textFonts = ['sans', 'dots', 'lobster', 'luckiest-guy', 'margarine', 'uncial-antiqua'] as const

export type TextFont = (typeof textFonts)[number]

export interface TextContent {
  kind: 'text'
  label: string
  font: TextFont
}

export interface IconContent {
  kind: 'icon'
  icon: IconName
  emoji: string
}

export interface QrLink {
  type: 'link'
  url: string
}

export interface QrWifi {
  type: 'wifi'
  ssid: string
  security: 'WPA' | 'WEP' | 'nopass'
  password: string
  hidden: boolean
}

export interface QrContact {
  type: 'contact'
  name: string
  company: string
  phone: string
  email: string
  website: string
}

export type QrPayload = QrLink | QrWifi | QrContact

export interface QrContent {
  kind: 'qr'
  payload: QrPayload
  caption: string
  quietZoneModules: 2 | 4
}

export interface SvgContent {
  kind: 'svg'
  fileName: string
  svgText: string
}

export type Content = TextContent | IconContent | QrContent | SvgContent

export const faceSides = ['principal', 'opposite'] as const

export type FaceSide = (typeof faceSides)[number]

export interface FaceDesign {
  content: Content
  ring: Ring
  featureStyle: FeatureStyle
  detailHeightMm: DetailHeight
}

export interface TokenDesign {
  shape: Shape
  widthMm: number
  heightMm: number
  cornerRadiusMm: number
  thicknessMm: number
  baseColor: FilamentColor
  detailColor: FilamentColor
  mirror: boolean
  activeFace: FaceSide
  principal: FaceDesign
  opposite: FaceDesign
}

export interface QrPreflight {
  status: 'ready' | 'caution' | 'blocked'
  canExport: boolean
  blockers: string[]
  cautions: string[]
  contrastRatio: number
  darkOnLight: boolean
  moduleSizeMm: number | null
  minimumWidthMm: number | null
  minimumHeightMm: number | null
}

export interface ExportResult {
  kind: 'stl' | '3mf' | 'svg' | 'png'
  blob: Blob | null
  filename: string
  error: string | null
}

const initialRing: Ring = { enabled: true, widthMm: 1.9, insetMm: 0, contentPaddingMm: 4 }

const initialPrincipal: FaceDesign = {
  content: { kind: 'text', label: '+10', font: 'sans' },
  ring: initialRing,
  featureStyle: 'raised',
  detailHeightMm: 0.8,
}

const initialOpposite: FaceDesign = {
  content: { kind: 'text', label: '', font: 'sans' },
  ring: { ...initialRing, enabled: false },
  featureStyle: 'raised',
  detailHeightMm: 0.8,
}

export const initialTokenDesign: TokenDesign = {
  shape: 'square',
  widthMm: 32,
  heightMm: 32,
  cornerRadiusMm: 0,
  thicknessMm: 3,
  baseColor: { name: 'Black', hex: '#000000' },
  detailColor: { name: 'Jade White', hex: '#FFFFFF' },
  mirror: false,
  activeFace: 'principal',
  principal: initialPrincipal,
  opposite: initialOpposite,
}

export function resolvedFace(design: TokenDesign, side: FaceSide): FaceDesign {
  if (side === 'principal' || design.mirror) return design.principal
  return design.opposite
}

export function setMirror(design: TokenDesign, mirror: boolean): TokenDesign {
  if (mirror) {
    return { ...design, mirror: true, activeFace: 'principal', opposite: design.principal }
  }
  return { ...design, mirror: false, activeFace: 'principal', opposite: design.principal }
}

export function faceHasFeature(face: FaceDesign): boolean {
  if (face.ring.enabled) return true
  switch (face.content.kind) {
    case 'text':
      return face.content.label.trim().length > 0
    case 'icon':
      return true
    case 'qr':
      return true
    case 'svg':
      return face.content.svgText.trim().length > 0
    default: {
      const unreachable: never = face.content
      return unreachable
    }
  }
}

export function announcedHeight(design: TokenDesign): number {
  const relief = faceSides.reduce((sum, side) => {
    const face = resolvedFace(design, side)
    if (face.featureStyle === 'raised' && faceHasFeature(face)) return sum + face.detailHeightMm
    return sum
  }, 0)
  return Math.round((design.thicknessMm + relief) * 10) / 10
}

export function inwardPocketMm(design: TokenDesign, side: FaceSide): number {
  const inward = (face: FaceDesign) => face.featureStyle !== 'raised' && faceHasFeature(face)
  const principalInward = inward(resolvedFace(design, 'principal'))
  const oppositeInward = inward(resolvedFace(design, 'opposite'))
  const targetInward = side === 'principal' ? principalInward : oppositeInward
  if (!targetInward) return 0
  const count = Number(principalInward) + Number(oppositeInward)
  const budget = Math.max(0, design.thicknessMm - 0.4)
  const share = count === 2 ? budget / 2 : budget
  return Math.min(resolvedFace(design, side).detailHeightMm, share)
}

export function engravedInsertMm(detailHeightMm: number, pocketMm: number): number {
  const requested = Math.max(0.3, detailHeightMm * 0.55)
  if (pocketMm + 1e-6 >= detailHeightMm) return Math.min(requested, pocketMm)
  return Math.min(pocketMm * 0.55, requested)
}
