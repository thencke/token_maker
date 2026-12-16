import { Shape, ShapePath, Vector2 } from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import type { Content, QrContent, TextFont } from '../domain/token-design'
import { encodeQrPayload, qrSymbol } from '../domain/qr-preflight'
import { displayContours, loadSansFont, mixedContours, sansContours } from './display-fonts'
import { loadGoogleFont } from './google-fonts'
import { emojiRectangles } from './emoji'
import { iconSvgs } from './icons'
import type { Vec2 } from './profiles'

export async function contentContours(content: Content, boxWidth: number, boxHeight: number): Promise<Vec2[][]> {
  switch (content.kind) {
    case 'text': {
      if (!content.label.trim()) return []
      if (content.remoteFont) {
        const [primary, fallback] = await Promise.all([loadGoogleFont(content.remoteFont), loadSansFont()])
        return mixedContours(primary, fallback, content.label, boxWidth, boxHeight)
      }
      return textContours(content.label, content.font, boxWidth, boxHeight)
    }
    case 'icon':
      if (content.emoji.trim()) return fitContours(await emojiRectangles(content.emoji), boxWidth, boxHeight)
      return fitContours(svgContours(iconSvgs[content.icon]), boxWidth, boxHeight)
    case 'svg':
      if (!content.svgText.trim()) return []
      return fitContours(svgContours(content.svgText), boxWidth, boxHeight)
    case 'qr':
      return fitContours(await qrContours(content, boxWidth, boxHeight), boxWidth, boxHeight)
    default: {
      const unreachable: never = content
      return unreachable
    }
  }
}

async function textContours(label: string, font: TextFont, boxWidth: number, boxHeight: number): Promise<Vec2[][]> {
  switch (font) {
    case 'dots':
      return dotContours(label, boxWidth, boxHeight)
    case 'sans':
      return sansContours(label, boxWidth, boxHeight)
    case 'lobster':
    case 'luckiest-guy':
    case 'margarine':
    case 'uncial-antiqua':
    case 'heavy-sans':
    case 'condensed':
    case 'monospace':
    case 'slab':
    case 'gothic':
    case 'stencil':
    case 'block':
    case 'futuristic':
      return displayContours(label, font, boxWidth, boxHeight)
    default: {
      const unreachable: never = font
      return unreachable
    }
  }
}

async function dotContours(label: string, boxWidth: number, boxHeight: number): Promise<Vec2[][]> {
  return rasterCircles(await sansContours(label, boxWidth, boxHeight), Math.min(boxWidth, boxHeight) / 14)
}

export async function dotSampleCircles(): Promise<Array<[number, number, number]>> {
  const contours = await dotContours('Aa1', 48, 16)
  return contours.map((ring) => {
    const xs = ring.map((point) => point[0])
    const ys = ring.map((point) => point[1])
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    return [(minX + maxX) / 2, (minY + maxY) / 2, (maxX - minX) / 2]
  })
}

function svgContours(source: string): Vec2[][] {
  const data = new SVGLoader().parse(source)
  const contours: Vec2[][] = []
  for (const path of data.paths) {
    for (const shape of path.toShapes()) {
      contours.push(...shapeContours(shape, true))
    }
  }
  return contours
}

async function qrContours(content: QrContent, boxWidth: number, boxHeight: number): Promise<Vec2[][]> {
  const encoded = encodeQrPayload(content.payload)
  const symbol = encoded.text ? qrSymbol(encoded.text) : null
  if (!symbol) return []
  const quiet = content.quietZoneModules
  const span = symbol.modules + quiet * 2
  const boxMm = Math.min(boxWidth, boxHeight)
  const caption = content.caption.trim()
  const qrSize = caption ? boxMm * 0.82 : boxMm
  const module = qrSize / span
  const origin = -qrSize / 2
  const squares: Vec2[][] = []
  for (let row = 0; row < symbol.modules; row += 1) {
    for (let column = 0; column < symbol.modules; column += 1) {
      if (!symbol.rows[row][column]) continue
      const x = origin + (column + quiet) * module
      const y = qrSize / 2 - (row + quiet + 1) * module
      squares.push([
        [x, y],
        [x + module, y],
        [x + module, y + module],
        [x, y + module],
      ])
    }
  }
  if (caption) {
    const captionContours = fitContours(await sansContours(caption), boxMm * 0.9, boxMm * 0.14).map((contour) =>
      contour.map(([x, y]) => [x, y - boxMm * 0.42] as Vec2),
    )
    squares.push(...captionContours)
  }
  return squares
}

function shapeContours(shape: Shape, flipY = false): Vec2[][] {
  const extracted = shape.extractPoints(4)
  const sign = flipY ? -1 : 1
  const outer = extracted.shape.map((point) => [point.x, point.y * sign] as Vec2)
  const holes = extracted.holes.map((hole) => hole.map((point) => [point.x, point.y * sign] as Vec2))
  return [outer, ...holes]
}

function rasterCircles(contours: Vec2[][], step: number): Vec2[][] {
  if (contours.length === 0) return []
  const xs = contours.flatMap((contour) => contour.map((point) => point[0]))
  const ys = contours.flatMap((contour) => contour.map((point) => point[1]))
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const circles: Vec2[][] = []
  for (let y = minY; y <= maxY; y += step) {
    for (let x = minX; x <= maxX; x += step) {
      if (!contains(x, y, contours)) continue
      circles.push(circle(x, y, step * 0.32))
    }
  }
  return circles
}

function circle(cx: number, cy: number, radius: number): Vec2[] {
  return Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]
  })
}

function contains(x: number, y: number, contours: Vec2[][]): boolean {
  let inside = false
  for (const contour of contours) {
    for (let index = 0, previous = contour.length - 1; index < contour.length; previous = index++) {
      const [xi, yi] = contour[index]
      const [xj, yj] = contour[previous]
      const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0) + xi
      if (intersects) inside = !inside
    }
  }
  return inside
}

export function fitContours(contours: Vec2[][], maxWidth: number, maxHeight: number): Vec2[][] {
  const points = contours.flat()
  if (points.length === 0) return []
  const xs = points.map((point) => point[0])
  const ys = points.map((point) => point[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const width = Math.max(maxX - minX, 0.001)
  const height = Math.max(maxY - minY, 0.001)
  const scale = Math.min(maxWidth / width, maxHeight / height)
  const centerX = (minX + maxX) / 2
  const centerY = (minY + maxY) / 2
  return contours.map((contour) =>
    contour.map(([x, y]) => [(x - centerX) * scale, (y - centerY) * scale]),
  )
}

export function shapePathFromContours(contours: Vec2[][]): ShapePath {
  const path = new ShapePath()
  for (const contour of contours) {
    contour.forEach((point, index) => {
      const vector = new Vector2(point[0], point[1])
      if (index === 0) path.moveTo(vector.x, vector.y)
      else path.lineTo(vector.x, vector.y)
    })
  }
  return path
}
