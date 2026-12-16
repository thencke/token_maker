import opentype from 'opentype.js'
import notoSansUrl from '../assets/fonts/NotoSans-Regular.ttf?url'
import lobsterUrl from '../assets/fonts/Lobster-Regular.ttf?url'
import luckiestGuyUrl from '../assets/fonts/LuckiestGuy-Regular.ttf?url'
import margarineUrl from '../assets/fonts/Margarine-Regular.ttf?url'
import uncialAntiquaUrl from '../assets/fonts/UncialAntiqua-Regular.ttf?url'
import archivoBlackUrl from '../assets/fonts/ArchivoBlack-Regular.ttf?url'
import barlowCondensedUrl from '../assets/fonts/BarlowCondensed-Bold.ttf?url'
import spaceMonoUrl from '../assets/fonts/SpaceMono-Bold.ttf?url'
import zillaSlabUrl from '../assets/fonts/ZillaSlab-Bold.ttf?url'
import unifrakturCookUrl from '../assets/fonts/UnifrakturCook-Bold.ttf?url'
import sairaStencilUrl from '../assets/fonts/SairaStencilOne-Regular.ttf?url'
import pressStartUrl from '../assets/fonts/PressStart2P-Regular.ttf?url'
import audiowideUrl from '../assets/fonts/Audiowide-Regular.ttf?url'
import type { Vec2 } from './profiles'

const displayFontFiles = {
  lobster: { url: lobsterUrl, file: 'Lobster-Regular.ttf' },
  'luckiest-guy': { url: luckiestGuyUrl, file: 'LuckiestGuy-Regular.ttf' },
  margarine: { url: margarineUrl, file: 'Margarine-Regular.ttf' },
  'uncial-antiqua': { url: uncialAntiquaUrl, file: 'UncialAntiqua-Regular.ttf' },
  'heavy-sans': { url: archivoBlackUrl, file: 'ArchivoBlack-Regular.ttf' },
  condensed: { url: barlowCondensedUrl, file: 'BarlowCondensed-Bold.ttf' },
  monospace: { url: spaceMonoUrl, file: 'SpaceMono-Bold.ttf' },
  slab: { url: zillaSlabUrl, file: 'ZillaSlab-Bold.ttf' },
  gothic: { url: unifrakturCookUrl, file: 'UnifrakturCook-Bold.ttf' },
  stencil: { url: sairaStencilUrl, file: 'SairaStencilOne-Regular.ttf' },
  block: { url: pressStartUrl, file: 'PressStart2P-Regular.ttf' },
  futuristic: { url: audiowideUrl, file: 'Audiowide-Regular.ttf' },
} as const

export type DisplayFont = keyof typeof displayFontFiles

const curveSteps = 8
const loadedFonts = new Map<string, Promise<opentype.Font>>()
let sansFont: Promise<opentype.Font> | null = null

export function loadSansFont(): Promise<opentype.Font> {
  sansFont ??= fontBytes('NotoSans-Regular.ttf', notoSansUrl).then((buffer) => opentype.parse(buffer))
  return sansFont
}

export function sansContours(label: string, boxWidth?: number, boxHeight?: number): Promise<Vec2[][]> {
  return loadSansFont().then((font) =>
    boxWidth === undefined || boxHeight === undefined ? lineContours(font, label) : wrappedContours(font, label, boxWidth, boxHeight),
  )
}

export function mixedContours(
  primary: opentype.Font,
  fallback: opentype.Font,
  label: string,
  boxWidth: number,
  boxHeight: number,
): Vec2[][] {
  const fontSize = Math.min(boxWidth, boxHeight) * 0.45
  const em = primary.unitsPerEm > 0 ? ((primary.ascender - primary.descender) / primary.unitsPerEm) * fontSize : fontSize
  const lineHeight = (em > 0 ? em : fontSize) * 1.12
  const lines = wrapMixedLines(primary, fallback, label, fontSize, boxWidth)
  const contours = lines.flatMap((line, index) => {
    if (!line) return []
    const width = mixedAdvance(primary, fallback, line, fontSize)
    return drawMixedLine(primary, fallback, line, -width / 2, index * lineHeight, fontSize)
  })
  return growToFit(contours, boxWidth, boxHeight)
}

export async function displayContours(label: string, font: DisplayFont, boxWidth?: number, boxHeight?: number): Promise<Vec2[][]> {
  const parsed = await loadDisplayFont(font)
  return boxWidth === undefined || boxHeight === undefined
    ? lineContours(parsed, label)
    : wrappedContours(parsed, label, boxWidth, boxHeight)
}

function lineContours(font: opentype.Font, label: string): Vec2[][] {
  return contoursFromPath(font.getPath(label, 0, 0, 72))
}

function wrappedContours(font: opentype.Font, label: string, boxWidth: number, boxHeight: number): Vec2[][] {
  const fontSize = Math.min(boxWidth, boxHeight) * 0.45
  const em = font.unitsPerEm > 0 ? ((font.ascender - font.descender) / font.unitsPerEm) * fontSize : fontSize
  const lineHeight = (em > 0 ? em : fontSize) * 1.12
  const lines = wrapLines(font, label, fontSize, boxWidth)
  const contours = lines.flatMap((line, index) => {
    if (!line) return []
    const width = font.getAdvanceWidth(line, fontSize)
    return contoursFromPath(font.getPath(line, -width / 2, index * lineHeight, fontSize))
  })
  return growToFit(contours, boxWidth, boxHeight)
}

function glyphDraws(font: opentype.Font, character: string): boolean {
  if (character.trim() === '') return true
  const glyph = font.charToGlyph(character)
  return glyph.unicode === character.codePointAt(0) && glyph.path.commands.length > 0
}

function fontFor(primary: opentype.Font, fallback: opentype.Font, character: string): opentype.Font {
  return glyphDraws(primary, character) ? primary : fallback
}

function mixedAdvance(primary: opentype.Font, fallback: opentype.Font, text: string, fontSize: number): number {
  let width = 0
  for (const character of text) width += fontFor(primary, fallback, character).getAdvanceWidth(character, fontSize)
  return width
}

function drawMixedLine(
  primary: opentype.Font,
  fallback: opentype.Font,
  line: string,
  x: number,
  y: number,
  fontSize: number,
): Vec2[][] {
  const contours: Vec2[][] = []
  let cursor = x
  for (const character of line) {
    const font = fontFor(primary, fallback, character)
    contours.push(...contoursFromPath(font.charToGlyph(character).getPath(cursor, y, fontSize)))
    cursor += font.getAdvanceWidth(character, fontSize)
  }
  return contours
}

function wrapMixedLines(
  primary: opentype.Font,
  fallback: opentype.Font,
  label: string,
  fontSize: number,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  for (const paragraph of label.split('\n')) {
    const words = paragraph.split(/\s+/).filter((word) => word.length > 0)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (current && mixedAdvance(primary, fallback, candidate, fontSize) > maxWidth) {
        lines.push(current)
        current = word
        continue
      }
      current = candidate
    }
    lines.push(current)
  }
  return lines
}

function wrapLines(font: opentype.Font, label: string, fontSize: number, maxWidth: number): string[] {
  const lines: string[] = []
  for (const paragraph of label.split('\n')) {
    const words = paragraph.split(/\s+/).filter((word) => word.length > 0)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (current && font.getAdvanceWidth(candidate, fontSize) > maxWidth) {
        lines.push(current)
        current = word
        continue
      }
      current = candidate
    }
    lines.push(current)
  }
  return lines
}

function growToFit(contours: Vec2[][], boxWidth: number, boxHeight: number): Vec2[][] {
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
  const grow = Math.min(boxWidth / width, boxHeight / height)
  const scale = grow > 1 ? grow : 1
  const centerX = (minX + maxX) / 2
  const centerY = (minY + maxY) / 2
  return contours.map((contour) => contour.map(([x, y]) => [(x - centerX) * scale, (y - centerY) * scale]))
}

function loadDisplayFont(font: DisplayFont): Promise<opentype.Font> {
  const cached = loadedFonts.get(font)
  if (cached) return cached
  const asset = displayFontFiles[font]
  const pending = fontBytes(asset.file, asset.url).then((buffer) => opentype.parse(buffer))
  loadedFonts.set(font, pending)
  return pending
}

async function fontBytes(file: string, url: string): Promise<ArrayBuffer> {
  // Node builtins stay inside this branch so the browser bundle does not include fs.
  if (typeof process !== 'undefined' && process.versions?.node) {
    const { readFileSync } = await import('node:fs')
    const { fileURLToPath } = await import('node:url')
    const filePath = fileURLToPath(new URL(`../assets/fonts/${file}`, import.meta.url))
    const buffer = readFileSync(filePath)
    return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer
  }
  const response = await fetch(url)
  return response.arrayBuffer()
}

function contoursFromPath(path: opentype.Path): Vec2[][] {
  const contours: Vec2[][] = []
  let current: Vec2[] = []
  let cursor: Vec2 = [0, 0]
  let start: Vec2 = [0, 0]
  const push = (x: number, y: number) => {
    const point: Vec2 = [round(x), round(-y)]
    const last = current[current.length - 1]
    if (!last || last[0] !== point[0] || last[1] !== point[1]) current.push(point)
    cursor = [x, y]
  }
  for (const command of path.commands) {
    switch (command.type) {
      case 'M':
        if (current.length > 2) contours.push(current)
        current = []
        push(command.x, command.y)
        start = [command.x, command.y]
        break
      case 'L':
        push(command.x, command.y)
        break
      case 'Q':
        sampleQuadratic(cursor, [command.x1, command.y1], [command.x, command.y], push)
        break
      case 'C':
        sampleCubic(cursor, [command.x1, command.y1], [command.x2, command.y2], [command.x, command.y], push)
        break
      case 'Z':
        push(start[0], start[1])
        if (current.length > 2) contours.push(current)
        current = []
        break
      default: {
        const unreachable: never = command
        void unreachable
        break
      }
    }
  }
  if (current.length > 2) contours.push(current)
  return contours
}

function sampleQuadratic(start: Vec2, control: Vec2, end: Vec2, push: (x: number, y: number) => void) {
  for (let step = 1; step <= curveSteps; step += 1) {
    const t = step / curveSteps
    const inverse = 1 - t
    push(
      inverse * inverse * start[0] + 2 * inverse * t * control[0] + t * t * end[0],
      inverse * inverse * start[1] + 2 * inverse * t * control[1] + t * t * end[1],
    )
  }
}

function sampleCubic(start: Vec2, controlA: Vec2, controlB: Vec2, end: Vec2, push: (x: number, y: number) => void) {
  for (let step = 1; step <= curveSteps; step += 1) {
    const t = step / curveSteps
    const inverse = 1 - t
    push(
      inverse ** 3 * start[0] + 3 * inverse ** 2 * t * controlA[0] + 3 * inverse * t ** 2 * controlB[0] + t ** 3 * end[0],
      inverse ** 3 * start[1] + 3 * inverse ** 2 * t * controlA[1] + 3 * inverse * t ** 2 * controlB[1] + t ** 3 * end[1],
    )
  }
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000
}
