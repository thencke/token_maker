import { BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement, type TokenDesign } from '../../src/domain/token-design'
import { buildToken } from '../../src/geometry/token-solids'

function circle(label: string): TokenDesign {
  return {
    ...initialTokenDesign,
    shape: 'circle',
    widthMm: 32,
    heightMm: 32,
    principal: withSoleElement(initialTokenDesign.principal, { content: { kind: 'text', label, font: 'sans', fontSizeMm: 6 } }),
  }
}

function projectedArea(geometry: BufferGeometry): number {
  const position = geometry.getAttribute('position')
  if (!position || position.count === 0) return 0
  let area = 0
  for (let index = 0; index < position.count; index += 3) {
    const ax = position.getX(index)
    const ay = position.getY(index)
    const bx = position.getX(index + 1)
    const by = position.getY(index + 1)
    const cx = position.getX(index + 2)
    const cy = position.getY(index + 2)
    area += Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2
  }
  return area
}

describe('text visibility', () => {
  it('shows +50 on the face beyond the ring alone', async () => {
    const withText = await buildToken(circle('+50'))
    const withoutText = await buildToken(circle(''))
    expect(projectedArea(withText.detail)).toBeGreaterThan(projectedArea(withoutText.detail) + 5)
  })

  it('replaces +50 with A1 and drops letters when the field is empty', async () => {
    const plus = await buildToken(circle('+50'))
    const letters = await buildToken(circle('A1'))
    const empty = await buildToken(circle(''))
    expect(Math.abs(projectedArea(plus.detail) - projectedArea(letters.detail))).toBeGreaterThan(1)
    expect(projectedArea(empty.detail)).toBeLessThan(projectedArea(plus.detail) - 5)
  })
})
