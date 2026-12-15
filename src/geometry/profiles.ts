import type { Shape } from '../domain/token-design'

export type Vec2 = [number, number]

const sideCount: Record<Exclude<Shape, 'circle' | 'square'>, number> = {
  triangle: 3,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
}

export function insetOutline(shape: Shape, widthMm: number, heightMm: number, insetMm: number, cornerRadiusMm: number): Vec2[] {
  if (shape === 'triangle') return offsetTriangle(widthMm, heightMm, insetMm, cornerRadiusMm)
  return profilePoints(
    shape,
    Math.max(widthMm - insetMm * 2, 0.4),
    Math.max(heightMm - insetMm * 2, 0.4),
    Math.max(cornerRadiusMm - insetMm, 0),
  )
}

export function profilePoints(shape: Shape, widthMm: number, heightMm: number, cornerRadiusMm = 0): Vec2[] {
  if (shape === 'square') return roundedRectangle(widthMm, heightMm, cornerRadiusMm)
  if (shape === 'triangle') return roundPolygon(trianglePoints(widthMm, heightMm), cornerRadiusMm)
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

export function maxCornerRadiusFor(shape: Shape, widthMm: number, heightMm: number): number {
  if (shape === 'square') return Math.min(widthMm, heightMm) / 2
  if (shape === 'triangle') return maxRoundRadius(trianglePoints(widthMm, heightMm))
  return 0
}

export function offsetTriangle(widthMm: number, heightMm: number, insetMm: number, cornerRadiusMm: number): Vec2[] {
  const sharp = trianglePoints(widthMm, heightMm)
  const moved = insetMm > 0.001 ? offsetConvex(sharp, insetMm) : sharp
  const usable = polygonArea(moved) > 1 ? moved : sharp
  return roundPolygon(usable, Math.max(cornerRadiusMm - insetMm, 0))
}

function trianglePoints(widthMm: number, heightMm: number): Vec2[] {
  const raw = Array.from({ length: 3 }, (_, index) => {
    const angle = Math.PI / 2 + (index * Math.PI * 2) / 3
    return [Math.cos(angle), Math.sin(angle)] as Vec2
  })
  const xs = raw.map((point) => point[0])
  const ys = raw.map((point) => point[1])
  const scaleX = widthMm / (Math.max(...xs) - Math.min(...xs))
  const scaleY = heightMm / (Math.max(...ys) - Math.min(...ys))
  return raw.map((point) => [point[0] * scaleX, point[1] * scaleY])
}

function maxRoundRadius(points: Vec2[]): number {
  const angles = interiorAngles(points)
  let limit = Number.POSITIVE_INFINITY
  for (let index = 0; index < points.length; index += 1) {
    const next = (index + 1) % points.length
    const perUnit = 1 / Math.tan(angles[index] / 2) + 1 / Math.tan(angles[next] / 2)
    limit = Math.min(limit, lengthOf(points[index], points[next]) / perUnit)
  }
  return Number.isFinite(limit) ? Math.max(limit, 0) : 0
}

function roundPolygon(points: Vec2[], cornerRadiusMm: number): Vec2[] {
  if (cornerRadiusMm <= 0.001) return points
  const radius = Math.min(cornerRadiusMm, maxRoundRadius(points))
  if (radius <= 0.001) return points
  const angles = interiorAngles(points)
  const segments = 8
  const rounded: Vec2[] = []
  for (let index = 0; index < points.length; index += 1) {
    const curr = points[index]
    const prev = points[(index - 1 + points.length) % points.length]
    const next = points[(index + 1) % points.length]
    const toPrev = norm(sub(prev, curr))
    const toNext = norm(sub(next, curr))
    const alpha = angles[index]
    const tangent = radius / Math.tan(alpha / 2)
    const incoming = add(curr, mul(toPrev, tangent))
    const outgoing = add(curr, mul(toNext, tangent))
    const bisector = norm(add(toPrev, toNext))
    const center = add(curr, mul(bisector, radius / Math.sin(alpha / 2)))
    rounded.push(incoming, ...arcBetween(center, incoming, outgoing, Math.PI - alpha, segments), outgoing)
  }
  return rounded
}

function arcBetween(center: Vec2, from: Vec2, to: Vec2, sweep: number, segments: number): Vec2[] {
  const start = Math.atan2(from[1] - center[1], from[0] - center[0])
  const end = Math.atan2(to[1] - center[1], to[0] - center[0])
  let delta = end - start
  while (delta < 0) delta += Math.PI * 2
  const alternate = delta - Math.PI * 2
  const chosen = Math.abs(Math.abs(delta) - sweep) <= Math.abs(Math.abs(alternate) - sweep) ? delta : alternate
  return Array.from({ length: segments }, (_, index) => {
    const angle = start + (chosen * (index + 1)) / (segments + 1)
    return [center[0] + Math.cos(angle) * lengthOf(center, from), center[1] + Math.sin(angle) * lengthOf(center, from)] as Vec2
  })
}

function offsetConvex(points: Vec2[], distance: number): Vec2[] {
  const lines = points.map((curr, index) => {
    const next = points[(index + 1) % points.length]
    const direction = norm(sub(next, curr))
    return { origin: add(curr, mul([-direction[1], direction[0]], distance)), direction }
  })
  return points.map((_, index) => {
    const previous = lines[(index - 1 + lines.length) % lines.length]
    const current = lines[index]
    return lineIntersect(previous.origin, previous.direction, current.origin, current.direction)
  })
}

function lineIntersect(origin: Vec2, direction: Vec2, otherOrigin: Vec2, otherDirection: Vec2): Vec2 {
  const denom = cross(direction, otherDirection)
  if (Math.abs(denom) < 1e-9) return origin
  const distance = cross(sub(otherOrigin, origin), otherDirection) / denom
  return add(origin, mul(direction, distance))
}

function interiorAngles(points: Vec2[]): number[] {
  return points.map((curr, index) => {
    const prev = points[(index - 1 + points.length) % points.length]
    const next = points[(index + 1) % points.length]
    const toPrev = norm(sub(prev, curr))
    const toNext = norm(sub(next, curr))
    return Math.abs(Math.atan2(cross(toPrev, toNext), dot(toPrev, toNext)))
  })
}

function polygonArea(points: Vec2[]): number {
  let sum = 0
  for (let index = 0; index < points.length; index += 1) {
    const next = points[(index + 1) % points.length]
    sum += points[index][0] * next[1] - next[0] * points[index][1]
  }
  return sum / 2
}

function sub(a: Vec2, b: Vec2): Vec2 {
  return [a[0] - b[0], a[1] - b[1]]
}

function add(a: Vec2, b: Vec2): Vec2 {
  return [a[0] + b[0], a[1] + b[1]]
}

function mul(vector: Vec2, scale: number): Vec2 {
  return [vector[0] * scale, vector[1] * scale]
}

function norm(vector: Vec2): Vec2 {
  const length = Math.hypot(vector[0], vector[1]) || 1
  return [vector[0] / length, vector[1] / length]
}

function cross(a: Vec2, b: Vec2): number {
  return a[0] * b[1] - a[1] * b[0]
}

function dot(a: Vec2, b: Vec2): number {
  return a[0] * b[0] + a[1] * b[1]
}

function lengthOf(a: Vec2, b: Vec2): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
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
