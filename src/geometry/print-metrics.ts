import type { Vec2 } from './profiles'

export interface PrintMetrics {
  strokeMm: number
  counterMm: number | null
  islandMm: number | null
}

const pxPerMm = 16

export function measurePrint(contours: Vec2[][]): PrintMetrics {
  const points = contours.flat()
  if (points.length === 0) return { strokeMm: Number.POSITIVE_INFINITY, counterMm: null, islandMm: null }
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const width = maxX - minX
  const height = maxY - minY
  if (width < 1e-6 || height < 1e-6) return { strokeMm: 0, counterMm: null, islandMm: null }
  const pad = 2
  const columns = Math.ceil(width * pxPerMm) + pad * 2
  const rows = Math.ceil(height * pxPerMm) + pad * 2
  const ink = raster(contours, minX, minY, columns, rows, pad)
  const distance = chamfer(ink, true)
  const strokes: number[] = []
  for (let y = 1; y < rows - 1; y += 1) {
    for (let x = 1; x < columns - 1; x += 1) {
      const value = distance[y][x]
      if (!ink[y][x] || value < 2) continue
      const medial =
        value >= distance[y - 1][x] &&
        value >= distance[y + 1][x] &&
        value >= distance[y][x - 1] &&
        value >= distance[y][x + 1]
      if (medial) strokes.push((2 * value) / pxPerMm)
    }
  }
  strokes.sort((left, right) => left - right)
  const strokeMm = strokes.length === 0 ? 0 : strokes[Math.floor((strokes.length - 1) * 0.2)]
  return {
    strokeMm,
    counterMm: smallestHole(ink, rows, columns),
    islandMm: smallestIsland(ink, rows, columns),
  }
}

export function printWarning(faceLabel: string, elementNumber: number, metrics: PrintMetrics): string | null {
  const thinStroke = metrics.strokeMm < 0.4
  const thinCounter = metrics.counterMm != null && metrics.counterMm < 0.5
  if (!thinStroke && !thinCounter) return null
  return `${faceLabel}, elemento ${elementNumber}: o traço fica fino para impressão`
}

function raster(contours: Vec2[][], minX: number, minY: number, columns: number, rows: number, pad: number): Uint8Array[] {
  const grid = Array.from({ length: rows }, () => new Uint8Array(columns))
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const px = minX + (x - pad + 0.5) / pxPerMm
      const py = minY + (y - pad + 0.5) / pxPerMm
      let inside = false
      for (const ring of contours) {
        if (contains(px, py, ring)) inside = !inside
      }
      grid[y][x] = inside ? 1 : 0
    }
  }
  return grid
}

function contains(x: number, y: number, ring: Vec2[]): boolean {
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const [xi, yi] = ring[index]
    const [xj, yj] = ring[previous]
    const crosses = yi > y !== yj > y
    if (crosses && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) inside = !inside
  }
  return inside
}

function chamfer(ink: Uint8Array[], onInk: boolean): Float32Array[] {
  const rows = ink.length
  const columns = ink[0]?.length ?? 0
  const distance = ink.map((row) => Float32Array.from(row, (value) => (onInk ? (value ? 1e6 : 0) : value ? 0 : 1e6)))
  const relax = (direction: 1 | -1) => {
    for (let y = direction > 0 ? 0 : rows - 1; direction > 0 ? y < rows : y >= 0; y += direction) {
      for (let x = direction > 0 ? 0 : columns - 1; direction > 0 ? x < columns : x >= 0; x += direction) {
        const filled = ink[y][x] === 1
        if (onInk ? !filled : filled) {
          distance[y][x] = 0
          continue
        }
        let best = distance[y][x]
        for (const [dy, dx, cost] of [
          [1, 0, 1],
          [0, 1, 1],
          [1, 1, 1.414],
          [1, -1, 1.414],
        ] as const) {
          const ny = y - direction * dy
          const nx = x - direction * dx
          if (ny < 0 || nx < 0 || ny >= rows || nx >= columns) continue
          best = Math.min(best, distance[ny][nx] + cost)
        }
        distance[y][x] = best
      }
    }
  }
  relax(1)
  relax(-1)
  return distance
}

function smallestHole(ink: Uint8Array[], rows: number, columns: number): number | null {
  const outside = ink.map((row) => new Uint8Array(row.length))
  const stack: Array<[number, number]> = []
  for (let x = 0; x < columns; x += 1) {
    stack.push([0, x], [rows - 1, x])
  }
  for (let y = 0; y < rows; y += 1) stack.push([y, 0], [y, columns - 1])
  while (stack.length > 0) {
    const next = stack.pop()
    if (!next) break
    const [y, x] = next
    if (y < 0 || x < 0 || y >= rows || x >= columns || outside[y][x] || ink[y][x]) continue
    outside[y][x] = 1
    stack.push([y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1])
  }
  const hole = ink.map((row, y) => Uint8Array.from(row, (value, x) => (value || outside[y][x] ? 0 : 1)))
  if (!hole.some((row) => row.some((value) => value === 1))) return null
  const distance = chamfer(hole.map((row) => Uint8Array.from(row, (value) => (value ? 0 : 1))), false)
  const seen = hole.map((row) => new Uint8Array(row.length))
  let smallest = Number.POSITIVE_INFINITY
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      if (!hole[y][x] || seen[y][x]) continue
      const component: Array<[number, number]> = [[y, x]]
      seen[y][x] = 1
      let maxDistance = 0
      for (let index = 0; index < component.length; index += 1) {
        const [cy, cx] = component[index]
        maxDistance = Math.max(maxDistance, distance[cy][cx])
        for (const [dy, dx] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const ny = cy + dy
          const nx = cx + dx
          if (ny < 0 || nx < 0 || ny >= rows || nx >= columns || seen[ny][nx] || !hole[ny][nx]) continue
          seen[ny][nx] = 1
          component.push([ny, nx])
        }
      }
      smallest = Math.min(smallest, (2 * maxDistance) / pxPerMm)
    }
  }
  return Number.isFinite(smallest) ? smallest : null
}

function smallestIsland(ink: Uint8Array[], rows: number, columns: number): number | null {
  const seen = ink.map((row) => new Uint8Array(row.length))
  let smallest = Number.POSITIVE_INFINITY
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      if (!ink[y][x] || seen[y][x]) continue
      let minColumn = x
      let maxColumn = x
      let minRow = y
      let maxRow = y
      const component: Array<[number, number]> = [[y, x]]
      seen[y][x] = 1
      for (let index = 0; index < component.length; index += 1) {
        const [cy, cx] = component[index]
        minColumn = Math.min(minColumn, cx)
        maxColumn = Math.max(maxColumn, cx)
        minRow = Math.min(minRow, cy)
        maxRow = Math.max(maxRow, cy)
        for (const [dy, dx] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const ny = cy + dy
          const nx = cx + dx
          if (ny < 0 || nx < 0 || ny >= rows || nx >= columns || seen[ny][nx] || !ink[ny][nx]) continue
          seen[ny][nx] = 1
          component.push([ny, nx])
        }
      }
      const side = Math.min(maxColumn - minColumn + 1, maxRow - minRow + 1) / pxPerMm
      smallest = Math.min(smallest, side)
    }
  }
  return Number.isFinite(smallest) ? smallest : null
}
