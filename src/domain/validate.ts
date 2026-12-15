import { maxCornerRadiusFor } from '../geometry/profiles'
import { faceSides, paddingBounds, resolvedFace, type Ring, type Shape, type TokenDesign } from './token-design'

export function sanitizeText(value: string, maxLength: number): string {
  return [...value].slice(0, maxLength).join('')
}

export function isValidSize(sizeMm: number): boolean {
  return Number.isFinite(sizeMm) && sizeMm >= 18 && sizeMm <= 250 && Math.abs(sizeMm - Math.round(sizeMm)) < 1e-6
}

export function isValidThickness(thicknessMm: number): boolean {
  if (!Number.isFinite(thicknessMm) || thicknessMm < 1.6 || thicknessMm > 8) return false
  const steps = Math.round((thicknessMm - 1.6) / 0.2)
  return Math.abs(thicknessMm - (1.6 + steps * 0.2)) < 1e-6
}

export function isFaceRingValid(widthMm: number, heightMm: number, ring: Ring): boolean {
  if (ring.widthMm < 0.6 || ring.insetMm < 0) return false
  const half = Math.min(widthMm, heightMm) / 2
  return ring.insetMm + ring.widthMm < half - 0.3
}

export function commitElementPadding(current: number, next: number, widthMm: number, heightMm: number, ring: Ring): number {
  if (!Number.isFinite(next)) return current
  const { minimum, maximum } = paddingBounds(widthMm, heightMm, ring)
  if (next < minimum - 1e-6 || next >= maximum - 1e-6) return current
  return next
}

function paddingsRespectRing(design: TokenDesign): boolean {
  return faceSides.every((side) => {
    const face = resolvedFace(design, side)
    const { minimum } = paddingBounds(design.widthMm, design.heightMm, face.ring)
    return face.elements.every((element) => element.contentPaddingMm >= minimum - 1e-6)
  })
}

export function isRingValid(design: TokenDesign): boolean {
  return (
    isFaceRingValid(design.widthMm, design.heightMm, design.principal.ring) &&
    isFaceRingValid(design.widthMm, design.heightMm, resolvedFace(design, 'opposite').ring)
  )
}

export function commitSize(current: number, next: number): number {
  return isValidSize(next) ? next : current
}

export function commitThickness(current: number, next: number): number {
  return isValidThickness(next) ? next : current
}

export function maxCornerRadius(widthMm: number, heightMm: number, shape: Shape = 'square'): number {
  return maxCornerRadiusFor(shape, widthMm, heightMm)
}

export function commitCornerRadius(
  current: number,
  next: number,
  widthMm: number,
  heightMm: number,
  shape: Shape = 'square',
): number {
  if (!Number.isFinite(next) || next < 0) return current
  return Math.min(next, maxCornerRadius(widthMm, heightMm, shape))
}

export function commitDesign(current: TokenDesign, next: TokenDesign): TokenDesign {
  if (!isValidSize(next.widthMm) || !isValidSize(next.heightMm) || !isValidThickness(next.thicknessMm)) return current
  if (!isRingValid(next) || !paddingsRespectRing(next)) return current
  const cornerRadiusMm = commitCornerRadius(
    current.cornerRadiusMm,
    next.cornerRadiusMm,
    next.widthMm,
    next.heightMm,
    next.shape,
  )
  return { ...next, cornerRadiusMm }
}
