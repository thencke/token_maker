import { describe, expect, it } from 'vitest'
import { initialTokenDesign, setMirror, withSoleElement, type TokenDesign } from '../../src/domain/token-design'
import { exportFilename } from '../../src/export/filenames'
import { buildToken, geometryBounds } from '../../src/geometry/token-solids'

function textPiece(offsetYmm: number): TokenDesign {
  return {
    ...initialTokenDesign,
    principal: withSoleElement(
      { ...initialTokenDesign.principal, ring: { ...initialTokenDesign.principal.ring, enabled: false } },
      { content: { kind: 'text', label: '+10', font: 'sans', fontSizeMm: 6 }, offsetXmm: 0, offsetYmm },
    ),
  }
}

describe('placed content', () => {
  it('moves a confirmed text offset up without leaving the face', async () => {
    const centered = geometryBounds((await buildToken(textPiece(0))).detail)
    const raised = await buildToken(textPiece(8))
    const bounds = geometryBounds(raised.detail)
    const union = geometryBounds(raised.union)
    expect(bounds.maxY).toBeGreaterThan(centered.maxY)
    expect(union.maxX).toBeLessThanOrEqual(16.01)
    expect(union.minX).toBeGreaterThanOrEqual(-16.01)
    expect(union.maxY).toBeLessThanOrEqual(16.01)
    expect(union.minY).toBeGreaterThanOrEqual(-16.01)
  })

  it('keeps an opposite offset from shifting the principal mark the same way', async () => {
    const principal = await buildToken(textPiece(0))
    const shiftedPrincipal = geometryBounds((await buildToken({
      ...textPiece(0),
      principal: withSoleElement(textPiece(0).principal, { offsetXmm: 8 }),
    })).detail)
    const opposite = await buildToken({
      ...initialTokenDesign,
      principal: textPiece(0).principal,
      opposite: withSoleElement(
        { ...initialTokenDesign.opposite, ring: { enabled: false, widthMm: 1.9, insetMm: 0 }, featureStyle: 'flush' },
        { content: { kind: 'icon', icon: 'star', emoji: '' }, offsetXmm: 8 },
      ),
    })
    expect(shiftedPrincipal.maxX).toBeGreaterThan(geometryBounds(principal.detail).maxX)
    expect(geometryBounds(opposite.detail).maxX).toBeLessThan(shiftedPrincipal.maxX)
  })

  it('places the mirrored mark on both faces', async () => {
    const mirrored = setMirror(
      {
        ...textPiece(8),
        principal: { ...textPiece(8).principal, featureStyle: 'raised', detailHeightMm: 0.8 },
      },
      true,
    )
    const bounds = geometryBounds((await buildToken(mirrored)).union)
    expect(bounds.minZ).toBeCloseTo(0, 1)
    expect(bounds.maxZ - bounds.minZ).toBeGreaterThan(4)
  })

  it('keeps two separated icons at a single detail height', async () => {
    const icon = { kind: 'icon' as const, icon: 'star' as const, emoji: '' }
    const design: TokenDesign = {
      ...initialTokenDesign,
      principal: {
        ...initialTokenDesign.principal,
        ring: { enabled: false, widthMm: 1.9, insetMm: 0 },
        activeElementId: 'b',
        elements: [
          { id: 'a', content: icon, contentPaddingMm: 8, offsetXmm: 0, offsetYmm: 8, scaleX: 1, scaleY: 1 },
          { id: 'b', content: { ...icon, icon: 'heart' }, contentPaddingMm: 8, offsetXmm: 0, offsetYmm: -8, scaleX: 1, scaleY: 1 },
        ],
      },
    }
    const detail = geometryBounds((await buildToken(design)).detail)
    expect(detail.maxY).toBeGreaterThan(0)
    expect(detail.minY).toBeLessThan(0)
    expect(detail.maxZ - detail.minZ).toBeCloseTo(0.8, 1)
    expect(detail.maxZ - detail.minZ).toBeLessThan(1.6)
    expect(exportFilename(design, 'svg', 'principal', 1)).toContain('token-principal-1-')
    const withCodes: TokenDesign = {
      ...design,
      principal: {
        ...design.principal,
        elements: [0, 1].map((index) => ({
          id: `qr-${index + 1}`,
          content: {
            kind: 'qr' as const,
            payload: { type: 'link' as const, url: 'https://example.com' },
            caption: '',
            quietZoneModules: 4 as const,
          },
          contentPaddingMm: 4,
          offsetXmm: 0,
          offsetYmm: 0,
          scaleX: 1,
          scaleY: 1,
        })),
      },
    }
    expect(exportFilename(withCodes, 'svg', 'principal', 1)).toContain('token-principal-1-')
    expect(exportFilename(withCodes, 'png', 'principal', 2)).toContain('token-principal-2-')
  })
})
