import type { Shape } from '../domain/token-design'

export type Vec2 = [number, number]

const sideCount: Record<Exclude<Shape, 'circle' | 'square'>, number> = {
  triangle: 3,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
}

export function profilePoints(shape: Shape, widthMm: number, heightMm: number, cornerRadiusMm = 0): Vec2[] {
  if (shape === 'square') return roundedRectangle(widthMm, heightMm, cornerRadiusMm)
  if (shape === 'circle') {
    const radiusX = widthMm / 2
    const radiusY = heightMm / 2
    return Array.from({ length: 64 }, (_, index) => {
      const angle = (index / 64) * Math.PI * 2
      return [Math.cos(angle) * radiusX, Math.sin(angle) * radiusY]
    })
  }

  const sides = sideCount[shape]
  const offset = shape === 'hexagon' ? Math.PI / 6 : Math.PI / 2
  const raw = Array.from({ length: sides }, (_, index) => {
    const angle = offset + (index * Math.PI * 2) / sides
    return [Math.cos(angle), Math.sin(angle)] as Vec2
  })
  const xs = raw.map((point) => point[0])
  const ys = raw.map((point) => point[1])
  const scaleX = widthMm / (Math.max(...xs) - Math.min(...xs))
  const scaleY = heightMm / (Math.max(...ys) - Math.min(...ys))
  return raw.map((point) => [point[0] * scaleX, point[1] * scaleY])
}

function roundedRectangle(widthMm: number, heightMm: number, cornerRadiusMm: number): Vec2[] {
  const halfWidth = widthMm / 2
  const halfHeight = heightMm / 2
  const radius = Math.min(Math.max(cornerRadiusMm, 0), halfWidth, halfHeight)
  if (radius <= 0.001) {
    return [
      [halfWidth, halfHeight],
      [-halfWidth, halfHeight],
      [-halfWidth, -halfHeight],
      [halfWidth, -halfHeight],
    ]
  }
  const segments = 8
  return [
    [halfWidth - radius, halfHeight],
    [-halfWidth + radius, halfHeight],
    ...cornerArc(-halfWidth + radius, halfHeight - radius, radius, Math.PI / 2, Math.PI, segments),
    [-halfWidth, -halfHeight + radius],
    ...cornerArc(-halfWidth + radius, -halfHeight + radius, radius, Math.PI, Math.PI * 1.5, segments),
    [halfWidth - radius, -halfHeight],
    ...cornerArc(halfWidth - radius, -halfHeight + radius, radius, Math.PI * 1.5, Math.PI * 2, segments),
    [halfWidth, halfHeight - radius],
    ...cornerArc(halfWidth - radius, halfHeight - radius, radius, 0, Math.PI / 2, segments).slice(0, -1),
  ]
}

function cornerArc(cx: number, cy: number, radius: number, start: number, end: number, segments: number): Vec2[] {
  return Array.from({ length: segments }, (_, index) => {
    const angle = start + ((end - start) * (index + 1)) / segments
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as Vec2
  })
}

export function scalePoints(points: Vec2[], factor: number): Vec2[] {
  return points.map((point) => [point[0] * factor, point[1] * factor])
}

export function mirrorPointsX(contours: Vec2[][]): Vec2[][] {
  return contours.map((contour) => contour.map(([x, y]) => [-x, y]))
}
