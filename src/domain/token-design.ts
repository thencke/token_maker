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

export const maxElementsPerFace = 6
export const initialElementId = 'element-1'

export interface FaceElement {
  id: string
  content: Content
  contentPaddingMm: number
  offsetXmm: number
  offsetYmm: number
  scaleX: number
  scaleY: number
}

export const faceSides = ['principal', 'opposite'] as const

export type FaceSide = (typeof faceSides)[number]

export interface FaceDesign {
  elements: FaceElement[]
  activeElementId: string | null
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

const initialRing: Ring = { enabled: true, widthMm: 1.9, insetMm: 0 }

const initialElement: FaceElement = {
  id: initialElementId,
  content: { kind: 'text', label: '+10', font: 'sans' },
  contentPaddingMm: 4,
  offsetXmm: 0,
  offsetYmm: 0,
  scaleX: 1,
  scaleY: 1,
}

const initialPrincipal: FaceDesign = {
  elements: [initialElement],
  activeElementId: initialElementId,
  ring: initialRing,
  featureStyle: 'raised',
  detailHeightMm: 0.8,
}

const initialOpposite: FaceDesign = {
  elements: [],
  activeElementId: null,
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

export function paddingBounds(widthMm: number, heightMm: number, ring: Ring): { minimum: number; maximum: number } {
  const half = Math.min(widthMm, heightMm) / 2
  return {
    minimum: ring.enabled ? ring.insetMm + ring.widthMm : 0.4,
    maximum: half - 0.3,
  }
}

export function createFaceElement(overrides: Partial<FaceElement> = {}): FaceElement {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    content: overrides.content ?? { kind: 'text', label: '', font: 'sans' },
    contentPaddingMm: overrides.contentPaddingMm ?? 4,
    offsetXmm: overrides.offsetXmm ?? 0,
    offsetYmm: overrides.offsetYmm ?? 0,
    scaleX: overrides.scaleX ?? 1,
    scaleY: overrides.scaleY ?? 1,
  }
}

export function withSoleElement(face: FaceDesign, patch: Partial<FaceElement> = {}): FaceDesign {
  const base = face.elements[0] ?? createFaceElement()
  const element: FaceElement = { ...base, ...patch, id: patch.id ?? base.id }
  return { ...face, elements: [element], activeElementId: element.id }
}

export function activeElement(face: FaceDesign): FaceElement | null {
  return face.elements.find((element) => element.id === face.activeElementId) ?? face.elements.at(-1) ?? null
}

export function addElement(face: FaceDesign, widthMm: number, heightMm: number): FaceDesign | null {
  if (face.elements.length >= maxElementsPerFace) return null
  const bounds = paddingBounds(widthMm, heightMm, face.ring)
  let contentPaddingMm = 4
  if (contentPaddingMm < bounds.minimum) contentPaddingMm = bounds.minimum
  if (!(contentPaddingMm < bounds.maximum)) contentPaddingMm = bounds.maximum - 0.05
  if (!(contentPaddingMm >= bounds.minimum) || !(contentPaddingMm < bounds.maximum)) return null
  const element = createFaceElement({ contentPaddingMm })
  return { ...face, elements: [...face.elements, element], activeElementId: element.id }
}

export function removeElement(face: FaceDesign, id: string): FaceDesign {
  const index = face.elements.findIndex((element) => element.id === id)
  if (index < 0) return face
  const elements = face.elements.filter((element) => element.id !== id)
  const behind = elements[index - 1] ?? elements[index] ?? null
  return { ...face, elements, activeElementId: behind?.id ?? null }
}

export function elementHasMark(element: FaceElement): boolean {
  switch (element.content.kind) {
    case 'text':
      return element.content.label.trim().length > 0
    case 'icon':
      return true
    case 'qr':
      return true
    case 'svg':
      return element.content.svgText.trim().length > 0
    default: {
      const unreachable: never = element.content
      return unreachable
    }
  }
}

export function faceHasFeature(face: FaceDesign): boolean {
  if (face.ring.enabled) return true
  return face.elements.some(elementHasMark)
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
