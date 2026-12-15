import type { Shape } from '../domain/token-design'

export type Vec2 = [number, number]

const sideCount: Record<Exclude<Shape, 'circle'>, number> = {
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
}

export function profilePoints(shape: Shape, sizeMm: number): Vec2[] {
  if (shape === 'circle') {
    const radius = sizeMm / 2
    return Array.from({ length: 64 }, (_, index) => {
      const angle = (index / 64) * Math.PI * 2
      return [Math.cos(angle) * radius, Math.sin(angle) * radius]
    })
  }

  const sides = sideCount[shape]
  const offset = shape === 'square' ? Math.PI / 4 : shape === 'hexagon' ? Math.PI / 6 : Math.PI / 2
  const raw = Array.from({ length: sides }, (_, index) => {
    const angle = offset + (index * Math.PI * 2) / sides
    return [Math.cos(angle), Math.sin(angle)] as Vec2
  })
  const xs = raw.map((point) => point[0])
  const scale = sizeMm / (Math.max(...xs) - Math.min(...xs))
  return raw.map((point) => [point[0] * scale, point[1] * scale])
}

export function scalePoints(points: Vec2[], factor: number): Vec2[] {
  return points.map((point) => [point[0] * factor, point[1] * factor])
}

export function mirrorPointsX(contours: Vec2[][]): Vec2[][] {
  return contours.map((contour) => contour.map(([x, y]) => [-x, y]))
}
