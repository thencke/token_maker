import { resolvedFace, type Ring, type TokenDesign } from './token-design'

export function sanitizeText(value: string, maxLength: number): string {
  return [...value].slice(0, maxLength).join('')
}

export function isValidSize(sizeMm: number): boolean {
  return Number.isFinite(sizeMm) && sizeMm >= 18 && sizeMm <= 80 && Math.abs(sizeMm - Math.round(sizeMm)) < 1e-6
}

export function isValidThickness(thicknessMm: number): boolean {
  if (!Number.isFinite(thicknessMm) || thicknessMm < 1.6 || thicknessMm > 8) return false
  const steps = Math.round((thicknessMm - 1.6) / 0.2)
  return Math.abs(thicknessMm - (1.6 + steps * 0.2)) < 1e-6
}

export function isFaceRingValid(sizeMm: number, ring: Ring): boolean {
  if (ring.widthMm < 0.6 || ring.insetMm < 0) return false
  const half = sizeMm / 2
  if (ring.insetMm + ring.widthMm >= half - 0.3) return false
  const minimumPadding = ring.enabled ? ring.insetMm + ring.widthMm : 0.4
  if (ring.contentPaddingMm < minimumPadding - 1e-6) return false
  if (ring.contentPaddingMm >= half - 0.3) return false
  return true
}

export function isRingValid(design: TokenDesign): boolean {
  return (
    isFaceRingValid(design.sizeMm, design.principal.ring) &&
    isFaceRingValid(design.sizeMm, resolvedFace(design, 'opposite').ring)
  )
}

export function commitSize(current: number, next: number): number {
  return isValidSize(next) ? next : current
}

export function commitThickness(current: number, next: number): number {
  return isValidThickness(next) ? next : current
}

export function commitDesign(current: TokenDesign, next: TokenDesign): TokenDesign {
  if (!isValidSize(next.sizeMm) || !isValidThickness(next.thicknessMm)) return current
  if (!isRingValid(next)) return current
  return next
}
