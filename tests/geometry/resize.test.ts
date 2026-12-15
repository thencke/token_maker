import { describe, expect, it } from 'vitest'
import { contourBounds, contoursFit, resizeByHandle, scaleContours, translateContours } from '../../src/geometry/placement'
import { profilePoints, type Vec2 } from '../../src/geometry/profiles'

const profile = profilePoints('square', 32, 32, 0)
const square: Vec2[][] = [
  [
    [-4, -4],
    [4, -4],
    [4, 4],
    [-4, 4],
  ],
]

function leftEdge(offset: Vec2, scaleX: number): number {
  return offset[0] + -4 * scaleX
}

function rightEdge(offset: Vec2, scaleX: number): number {
  return offset[0] + 4 * scaleX
}

describe('element resize', () => {
  it('leaves a scale of 1 unchanged', () => {
    expect(scaleContours(square, 1, 1)).toEqual(square)
  })

  it('drags the east handle without moving the left edge or the height', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'e', [8, 0], profile)
    expect(resized.scale[1]).toBe(1)
    expect(resized.scale[0]).toBeCloseTo(1.5, 5)
    expect(leftEdge(resized.offset, resized.scale[0])).toBeCloseTo(-4, 5)
    expect(rightEdge(resized.offset, resized.scale[0]) - leftEdge(resized.offset, resized.scale[0])).toBeCloseTo(12, 5)
  })

  it('drags the west handle without moving the right edge', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'w', [-8, 0], profile)
    expect(rightEdge(resized.offset, resized.scale[0])).toBeCloseTo(4, 5)
    expect(resized.scale[1]).toBe(1)
  })

  it('keeps the current proportion when shift is held on a corner handle', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'ne', [8, 6], profile, true)
    expect(resized.scale[0]).toBeCloseTo(resized.scale[1], 5)
    expect(resized.scale[0]).toBeCloseTo(1.5, 5)
    expect(leftEdge(resized.offset, resized.scale[0])).toBeCloseTo(-4, 5)
    expect(resized.offset[1] + -4 * resized.scale[1]).toBeCloseTo(-4, 5)
    const wide = resizeByHandle(square, [0, 0], [2, 1], 'ne', [16, 6], profile, true)
    const wideWidth = rightEdge(wide.offset, wide.scale[0]) - leftEdge(wide.offset, wide.scale[0])
    const wideHeight = wide.offset[1] + 4 * wide.scale[1] - (wide.offset[1] + -4 * wide.scale[1])
    expect(wideWidth / wideHeight).toBeCloseTo(2, 5)
  })

  it('ignores shift on a side handle', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'e', [8, 0], profile, true)
    expect(resized.scale[0]).toBeCloseTo(1.5, 5)
    expect(resized.scale[1]).toBe(1)
  })

  it('drags the north-east handle and keeps the south-west corner', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'ne', [8, 6], profile)
    expect(resized.scale[0]).toBeCloseTo(1.5, 5)
    expect(resized.scale[1]).toBeCloseTo(1.25, 5)
    expect(leftEdge(resized.offset, resized.scale[0])).toBeCloseTo(-4, 5)
    expect(resized.offset[1] + -4 * resized.scale[1]).toBeCloseTo(-4, 5)
  })

  it('stops an east drag at the outer contour and keeps the left edge', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'e', [40, 0], profile)
    const placed = translateContours(scaleContours(square, resized.scale[0], resized.scale[1]), resized.offset)
    expect(contoursFit(placed, profile)).toBe(true)
    expect(leftEdge(resized.offset, resized.scale[0])).toBeCloseTo(-4, 1)
    expect(rightEdge(resized.offset, resized.scale[0])).toBeLessThan(16)
  })

  it('does not shrink a side below 1 mm', () => {
    const resized = resizeByHandle(square, [0, 0], [1, 1], 'e', [-3.9, 0], profile)
    const width = rightEdge(resized.offset, resized.scale[0]) - leftEdge(resized.offset, resized.scale[0])
    expect(width).toBeCloseTo(1, 5)
    expect(contourBounds(scaleContours(square, resized.scale[0], resized.scale[1]))).not.toBeNull()
  })
})
