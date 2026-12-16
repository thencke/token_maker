import { describe, expect, it } from 'vitest'
import { initialTokenDesign, withSoleElement, type Content, type TokenDesign } from '../../src/domain/token-design'
import { geometryBounds, buildToken } from '../../src/geometry/token-solids'
import { geometryToStl } from '../../src/export/stl'

function design(patch: Partial<TokenDesign> & { content?: Content }): TokenDesign {
  const { content, ...rest } = patch
  return {
    ...initialTokenDesign,
    ...rest,
    principal: content ? withSoleElement(initialTokenDesign.principal, { content }) : initialTokenDesign.principal,
  }
}

describe('text tokens', () => {
  it('builds the default solid at 32 × 32 × 3 mm', async () => {
    const solids = await buildToken(initialTokenDesign)
    const bounds = geometryBounds(solids.union)
    expect(bounds.maxX - bounds.minX).toBeCloseTo(32, 0)
    expect(bounds.maxY - bounds.minY).toBeCloseTo(32, 0)
    expect(bounds.maxZ - bounds.minZ).toBeCloseTo(3, 1)
    expect(bounds.minZ).toBeCloseTo(0, 2)
    expect(solids.union.getAttribute('position').count).toBeGreaterThan(0)
  })

  it('uses size as the token diameter, not the artwork size', async () => {
    const small = await buildToken(design({ shape: 'circle', widthMm: 32, heightMm: 32, content: { kind: 'text', label: '+50', font: 'sans', fontSizeMm: 6 } }))
    const large = await buildToken(design({ shape: 'circle', widthMm: 50, heightMm: 50, content: { kind: 'text', label: '+50', font: 'sans', fontSizeMm: 6 } }))
    const smallBody = geometryBounds(small.base)
    const largeBody = geometryBounds(large.base)
    expect(smallBody.maxX - smallBody.minX).toBeCloseTo(32, 0)
    expect(largeBody.maxX - largeBody.minX).toBeCloseTo(50, 0)
    expect((largeBody.maxX - largeBody.minX) / (smallBody.maxX - smallBody.minX)).toBeCloseTo(50 / 32, 1)
  })

  it('builds a 25 mm hexagon labeled +5 as one closed volume', async () => {
    const solids = await buildToken(
      design({
        shape: 'hexagon',
        widthMm: 25,
        heightMm: 25,
        content: { kind: 'text', label: '+5', font: 'sans', fontSizeMm: 6 },
      }),
    )
    const bounds = geometryBounds(solids.union)
    expect(bounds.maxX - bounds.minX).toBeCloseTo(25, 0)
    expect(bounds.maxZ).toBeCloseTo(3, 1)
    const stl = geometryToStl(solids.union)
    expect(stl.size).toBeGreaterThan(80)
  })
})
