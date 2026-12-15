import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'

const font = opentype.parse(readFileSync('src/assets/fonts/NotoSans-Regular.ttf'))
const chars = Array.from(
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 +-!?−',
)

function round(value) {
  return Math.round(value * 100) / 100
}

function outline(glyph) {
  const path = glyph.getPath(0, 0, font.unitsPerEm)
  const parts = []
  let start = null
  let current = null
  for (const command of path.commands) {
    if (command.type === 'M') {
      start = [command.x, -command.y]
      current = start
      parts.push('m', round(command.x), round(-command.y))
    } else if (command.type === 'L') {
      current = [command.x, -command.y]
      parts.push('l', round(command.x), round(-command.y))
    } else if (command.type === 'Q') {
      current = [command.x, -command.y]
      parts.push('q', round(command.x), round(-command.y), round(command.x1), round(-command.y1))
    } else if (command.type === 'C') {
      current = [command.x, -command.y]
      parts.push(
        'b',
        round(command.x),
        round(-command.y),
        round(command.x1),
        round(-command.y1),
        round(command.x2),
        round(-command.y2),
      )
    } else if (command.type === 'Z' && start && current) {
      if (current[0] !== start[0] || current[1] !== start[1]) {
        parts.push('l', round(start[0]), round(start[1]))
      }
    }
  }
  return parts.join(' ')
}

const glyphs = {}
for (const char of chars) {
  const glyph = font.charToGlyph(char === '−' ? '-' : char)
  glyphs[char] = {
    ha: glyph.advanceWidth || Math.round(font.unitsPerEm * 0.33),
    o: outline(glyph),
  }
}

const data = {
  glyphs,
  familyName: 'Noto Sans',
  ascender: font.ascender,
  descender: font.descender,
  underlinePosition: font.tables.post?.underlinePosition ?? -100,
  underlineThickness: font.tables.post?.underlineThickness ?? 50,
  boundingBox: {
    yMin: font.descender,
    yMax: font.ascender,
    xMin: 0,
    xMax: font.unitsPerEm,
  },
  resolution: font.unitsPerEm,
  original_font_information: {
    copyright: 'Copyright Google LLC. Noto Sans is licensed under the SIL Open Font License 1.1.',
    familyName: 'Noto Sans',
  },
}

writeFileSync('src/assets/fonts/noto-sans.typeface.json', JSON.stringify(data))
console.log('glyphs', Object.keys(glyphs).length)
