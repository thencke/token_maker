import { paddingBounds, type FaceDesign, type FaceElement, type TokenDesign } from '../domain/token-design'
import { contentContours } from './content-shapes'
import { profilePoints, type Vec2 } from './profiles'

const edgeMarginMm = 0.05
const minimumSideMm = 1
export const centerSnapMm = 0.6

export function snapOffsetToAxes(offset: Vec2): Vec2 {
  return [Math.abs(offset[0]) <= centerSnapMm ? 0 : offset[0], Math.abs(offset[1]) <= centerSnapMm ? 0 : offset[1]]
}

export type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export interface ContourBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export function scaleContours(contours: Vec2[][], scaleX: number, scaleY: number): Vec2[][] {
  if (scaleX === 1 && scaleY === 1) return contours
  return contours.map((contour) => contour.map(([x, y]) => [x * scaleX, y * scaleY]))
}

export function contourBounds(contours: Vec2[][]): ContourBounds | null {
  const points = contours.flat()
  if (points.length === 0) return null
  return {
    minX: Math.min(...points.map((point) => point[0])),
    maxX: Math.max(...points.map((point) => point[0])),
    minY: Math.min(...points.map((point) => point[1])),
    maxY: Math.max(...points.map((point) => point[1])),
  }
}

export function resizeByHandle(
  natural: Vec2[][],
  offset: Vec2,
  scale: Vec2,
  handle: ResizeHandle,
  pointer: Vec2,
  profile: Vec2[],
  preserveAspect = false,
): { offset: Vec2; scale: Vec2 } {
  const current = placedBox(natural, offset, scale)
  if (!current) return { offset, scale }
  const corner = handle === 'ne' || handle === 'nw' || handle === 'se' || handle === 'sw'
  const target = preserveAspect && corner ? proportionalBox(current, handle, pointer) : freeBox(current, handle, pointer)
  return placementFromBox(natural, fittedBox(natural, current, target, profile))
}

export function fitScaledPlacement(
  natural: Vec2[][],
  scale: Vec2,
  offset: Vec2,
  profile: Vec2[],
): { offset: Vec2; scale: Vec2 } {
  const bounds = contourBounds(natural)
  if (!bounds || natural.length === 0) return { offset, scale }
  const naturalWidth = Math.max(bounds.maxX - bounds.minX, 1e-6)
  const naturalHeight = Math.max(bounds.maxY - bounds.minY, 1e-6)
  const minScale: Vec2 = [Math.min(scale[0], minimumSideMm / naturalWidth), Math.min(scale[1], minimumSideMm / naturalHeight)]
  const attempt = (step: number) => {
    const nextScale: Vec2 = [minScale[0] + (scale[0] - minScale[0]) * step, minScale[1] + (scale[1] - minScale[1]) * step]
    const scaled = scaleContours(natural, nextScale[0], nextScale[1])
    const nextOffset = clampOffset(scaled, offset, profile)
    return { offset: nextOffset, scale: nextScale }
  }
  if (placementFits(natural, attempt(1), profile)) return attempt(1)
  let low = 0
  let high = 1
  let best = attempt(0)
  for (let step = 0; step < 16; step += 1) {
    const mid = (low + high) / 2
    const candidate = attempt(mid)
    if (placementFits(natural, candidate, profile)) {
      best = candidate
      low = mid
    } else {
      high = mid
    }
  }
  return best
}

export function translateContours(contours: Vec2[][], offset: Vec2): Vec2[][] {
  if (offset[0] === 0 && offset[1] === 0) return contours
  return contours.map((contour) => contour.map(([x, y]) => [x + offset[0], y + offset[1]]))
}

export function contoursFit(contours: Vec2[][], profile: Vec2[]): boolean {
  if (profile.length < 3) return false
  return contours.every((contour) => contour.every((point) => pointFits(point, profile)))
}

export function placementLocked(contours: Vec2[][], profile: Vec2[]): boolean {
  return contours.length > 0 && !contoursFit(contours, profile)
}

export function clampOffset(contours: Vec2[][], offset: Vec2, profile: Vec2[]): Vec2 {
  if (contours.length === 0) return offset
  if (contoursFit(translateContours(contours, offset), profile)) return offset
  if (!contoursFit(contours, profile)) return [0, 0]
  let low = 0
  let high = 1
  for (let step = 0; step < 16; step += 1) {
    const mid = (low + high) / 2
    const candidate: Vec2 = [offset[0] * mid, offset[1] * mid]
    if (contoursFit(translateContours(contours, candidate), profile)) low = mid
    else high = mid
  }
  return [offset[0] * low, offset[1] * low]
}

export async function fitDesign(design: TokenDesign): Promise<TokenDesign> {
  const principal = await fitFace(design, design.principal)
  const opposite = design.mirror ? principal : await fitFace(design, design.opposite)
  if (principal === design.principal && opposite === design.opposite) return design
  return { ...design, principal, opposite }
}

async function fitFace(design: TokenDesign, face: FaceDesign): Promise<FaceDesign> {
  const profile = profilePoints(design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm)
  const bounds = paddingBounds(design.widthMm, design.heightMm, face.ring)
  let changed = false
  const elements: FaceElement[] = []
  for (const element of face.elements) {
    let contentPaddingMm = element.contentPaddingMm
    if (contentPaddingMm >= bounds.maximum) {
      contentPaddingMm = Math.max(bounds.minimum, bounds.maximum - 0.05)
      changed = true
    }
    const usableWidth = Math.max(0.6, design.widthMm - contentPaddingMm * 2)
    const usableHeight = Math.max(0.6, design.heightMm - contentPaddingMm * 2)
    const contours = await contentContours(element.content, usableWidth, usableHeight)
    const fitted =
      element.content.kind === 'text'
        ? { offset: [element.offsetXmm, element.offsetYmm] as Vec2, scale: [element.scaleX, element.scaleY] as Vec2 }
        : fitScaledPlacement(contours, [element.scaleX, element.scaleY], [element.offsetXmm, element.offsetYmm], profile)
    if (
      Math.abs(fitted.offset[0] - element.offsetXmm) > 1e-4 ||
      Math.abs(fitted.offset[1] - element.offsetYmm) > 1e-4 ||
      Math.abs(fitted.scale[0] - element.scaleX) > 1e-4 ||
      Math.abs(fitted.scale[1] - element.scaleY) > 1e-4
    ) {
      changed = true
    }
    if (!changed) {
      elements.push(element)
      continue
    }
    elements.push({
      ...element,
      contentPaddingMm,
      offsetXmm: fitted.offset[0],
      offsetYmm: fitted.offset[1],
      scaleX: fitted.scale[0],
      scaleY: fitted.scale[1],
    })
  }
  if (!changed) return face
  return { ...face, elements }
}

interface AxisBox {
  left: number
  right: number
  bottom: number
  top: number
}

function freeBox(current: AxisBox, handle: ResizeHandle, pointer: Vec2): AxisBox {
  const target = { ...current }
  if (handle === 'e' || handle === 'ne' || handle === 'se') target.right = Math.max(pointer[0], current.left + minimumSideMm)
  if (handle === 'w' || handle === 'nw' || handle === 'sw') target.left = Math.min(pointer[0], current.right - minimumSideMm)
  if (handle === 'n' || handle === 'ne' || handle === 'nw') target.top = Math.max(pointer[1], current.bottom + minimumSideMm)
  if (handle === 's' || handle === 'se' || handle === 'sw') target.bottom = Math.min(pointer[1], current.top - minimumSideMm)
  return target
}

function proportionalBox(current: AxisBox, handle: ResizeHandle, pointer: Vec2): AxisBox {
  const width = Math.max(current.right - current.left, 1e-6)
  const height = Math.max(current.top - current.bottom, 1e-6)
  const movesEast = handle === 'ne' || handle === 'se'
  const movesNorth = handle === 'ne' || handle === 'nw'
  const fixedX = movesEast ? current.left : current.right
  const fixedY = movesNorth ? current.bottom : current.top
  const proposedWidth = Math.max(movesEast ? pointer[0] - fixedX : fixedX - pointer[0], minimumSideMm)
  const proposedHeight = Math.max(movesNorth ? pointer[1] - fixedY : fixedY - pointer[1], minimumSideMm)
  const widthScale = proposedWidth / width
  const heightScale = proposedHeight / height
  const uniform = Math.max(
    Math.abs(widthScale - 1) >= Math.abs(heightScale - 1) ? widthScale : heightScale,
    minimumSideMm / width,
    minimumSideMm / height,
  )
  const nextWidth = width * uniform
  const nextHeight = height * uniform
  return {
    left: movesEast ? fixedX : fixedX - nextWidth,
    right: movesEast ? fixedX + nextWidth : fixedX,
    bottom: movesNorth ? fixedY : fixedY - nextHeight,
    top: movesNorth ? fixedY + nextHeight : fixedY,
  }
}

function placedBox(natural: Vec2[][], offset: Vec2, scale: Vec2): AxisBox | null {
  const bounds = contourBounds(natural)
  if (!bounds) return null
  return {
    left: offset[0] + bounds.minX * scale[0],
    right: offset[0] + bounds.maxX * scale[0],
    bottom: offset[1] + bounds.minY * scale[1],
    top: offset[1] + bounds.maxY * scale[1],
  }
}

function placementFromBox(natural: Vec2[][], box: AxisBox): { offset: Vec2; scale: Vec2 } {
  const bounds = contourBounds(natural)
  if (!bounds) return { offset: [0, 0], scale: [1, 1] }
  const naturalWidth = Math.max(bounds.maxX - bounds.minX, 1e-6)
  const naturalHeight = Math.max(bounds.maxY - bounds.minY, 1e-6)
  const scale: Vec2 = [(box.right - box.left) / naturalWidth, (box.top - box.bottom) / naturalHeight]
  return {
    offset: [box.left - bounds.minX * scale[0], box.bottom - bounds.minY * scale[1]],
    scale,
  }
}

function fittedBox(natural: Vec2[][], current: AxisBox, target: AxisBox, profile: Vec2[]): AxisBox {
  const at = (step: number): AxisBox => ({
    left: current.left + (target.left - current.left) * step,
    right: current.right + (target.right - current.right) * step,
    bottom: current.bottom + (target.bottom - current.bottom) * step,
    top: current.top + (target.top - current.top) * step,
  })
  if (placementFits(natural, placementFromBox(natural, at(1)), profile)) return at(1)
  let low = 0
  let high = 1
  let best = at(0)
  for (let step = 0; step < 16; step += 1) {
    const mid = (low + high) / 2
    const candidate = at(mid)
    if (placementFits(natural, placementFromBox(natural, candidate), profile)) {
      best = candidate
      low = mid
    } else {
      high = mid
    }
  }
  return best
}

function placementFits(natural: Vec2[][], placement: { offset: Vec2; scale: Vec2 }, profile: Vec2[]): boolean {
  const placed = translateContours(scaleContours(natural, placement.scale[0], placement.scale[1]), placement.offset)
  return contoursFit(placed, profile)
}

function pointFits(point: Vec2, profile: Vec2[]): boolean {
  if (!pointInPolygon(point, profile)) return false
  let nearest = Infinity
  for (let index = 0; index < profile.length; index += 1) {
    const next = profile[(index + 1) % profile.length]
    nearest = Math.min(nearest, distanceToSegment(point, profile[index], next))
  }
  return nearest >= edgeMarginMm
}

function pointInPolygon(point: Vec2, polygon: Vec2[]): boolean {
  let inside = false
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const current = polygon[index]
    const prior = polygon[previous]
    const crosses = current[1] > point[1] !== prior[1] > point[1]
    if (!crosses) continue
    const x = ((prior[0] - current[0]) * (point[1] - current[1])) / (prior[1] - current[1]) + current[0]
    if (point[0] < x) inside = !inside
  }
  return inside
}

function distanceToSegment(point: Vec2, start: Vec2, end: Vec2): number {
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const lengthSq = dx * dx + dy * dy
  if (lengthSq === 0) return Math.hypot(point[0] - start[0], point[1] - start[1])
  const t = Math.max(0, Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSq))
  return Math.hypot(point[0] - (start[0] + dx * t), point[1] - (start[1] + dy * t))
}
