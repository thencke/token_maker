import opentype from 'opentype.js'
import emojiUrl from '../assets/fonts/NotoEmoji-Regular.ttf?url'
import type { Vec2 } from './profiles'

let fontPromise: Promise<opentype.Font> | null = null

async function emojiBytes(): Promise<ArrayBuffer> {
  if (typeof process !== 'undefined' && process.versions?.node) {
    const { readFileSync } = await import('node:fs')
    const { fileURLToPath } = await import('node:url')
    const filePath = fileURLToPath(new URL('../assets/fonts/NotoEmoji-Regular.ttf', import.meta.url))
    const buffer = readFileSync(filePath)
    return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer
  }
  const response = await fetch(emojiUrl)
  return response.arrayBuffer()
}

function loadEmojiFont(): Promise<opentype.Font> {
  fontPromise ??= emojiBytes().then((buffer) => opentype.parse(buffer))
  return fontPromise
}

export function singleEmoji(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parts = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(trimmed)]
  if (parts.length !== 1) return null
  return /\p{Extended_Pictographic}/u.test(parts[0].segment) ? parts[0].segment : null
}

export async function emojiRectangles(value: string): Promise<Vec2[][]> {
  const emoji = singleEmoji(value)
  if (!emoji) throw new Error(value.trim() ? 'Enter one emoji.' : 'Enter one emoji.')
  const font = await loadEmojiFont()
  const glyph = font.charToGlyph(emoji)
  if (!glyph.unicode || glyph.name === '.notdef') {
    throw new Error('This emoji is not available in the bundled emoji set.')
  }
  const size = 48
  const path = glyph.getPath(4, size - 4, size - 8)
  const contours = pathToContours(path)
  if (contours.length === 0) throw new Error('This emoji is not available in the bundled emoji set.')
  const rectangles: Vec2[][] = []
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!pointInContours(x + 0.5, -(y + 0.5), contours)) continue
      rectangles.push([
        [x, -y],
        [x + 1, -y],
        [x + 1, -(y + 1)],
        [x, -(y + 1)],
      ])
    }
  }
  if (rectangles.length === 0) throw new Error('This emoji is not available in the bundled emoji set.')
  return rectangles
}

function pathToContours(path: opentype.Path): Vec2[][] {
  const contours: Vec2[][] = []
  let current: Vec2[] = []
  for (const command of path.commands) {
    if (command.type === 'M') {
      if (current.length > 2) contours.push(current)
      current = [[command.x, -command.y]]
    } else if (command.type === 'L' || command.type === 'Q' || command.type === 'C') {
      current.push([command.x, -command.y])
    } else if (command.type === 'Z' && current.length > 2) {
      contours.push(current)
      current = []
    }
  }
  if (current.length > 2) contours.push(current)
  return contours
}

function pointInContours(x: number, y: number, contours: Vec2[][]): boolean {
  let inside = false
  for (const contour of contours) {
    for (let index = 0, previous = contour.length - 1; index < contour.length; previous = index++) {
      const [xi, yi] = contour[index]
      const [xj, yj] = contour[previous]
      const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
      if (intersects) inside = !inside
    }
  }
  return inside
}
