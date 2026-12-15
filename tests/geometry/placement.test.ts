import { describe, expect, it } from 'vitest'
import { centerSnapMm, clampOffset, contoursFit, placementLocked, snapOffsetToAxes, translateContours } from '../../src/geometry/placement'
import { profilePoints, type Vec2 } from '../../src/geometry/profiles'

const profile = profilePoints('square', 32, 32, 0)
const square: Vec2[][] = [
  [
    [-5, -5],
    [5, -5],
    [5, 5],
    [-5, 5],
  ],
]

describe('placement limit', () => {
  it('keeps an offset that stays 0.05 mm inside the outer edge', () => {
    expect(contoursFit(translateContours(square, [0, 10]), profile)).toBe(true)
    expect(clampOffset(square, [0, 10], profile)).toEqual([0, 10])
  })

  it('pulls a crossing offset back toward the center along the same line', () => {
    const requested: Vec2 = [0, 20]
    expect(contoursFit(translateContours(square, requested), profile)).toBe(false)
    const clamped = clampOffset(square, requested, profile)
    expect(clamped[0]).toBe(0)
    expect(clamped[1]).toBeGreaterThan(10)
    expect(clamped[1]).toBeLessThan(20)
    expect(contoursFit(translateContours(square, clamped), profile)).toBe(true)
    expect(contoursFit(translateContours(square, [0, clamped[1] + 0.2]), profile)).toBe(false)
  })

  it('locks a contour that already crosses the edge at the center', () => {
    const overflowing: Vec2[][] = [
      [
        [-20, -20],
        [20, -20],
        [20, 20],
        [-20, 20],
      ],
    ]
    expect(placementLocked(overflowing, profile)).toBe(true)
    expect(clampOffset(overflowing, [4, 4], profile)).toEqual([0, 0])
  })

  it('leaves an empty contour at the requested offset', () => {
    expect(clampOffset([], [3, 4], profile)).toEqual([3, 4])
    expect(placementLocked([], profile)).toBe(false)
  })

  it('snaps each axis independently when the offset is within 0.6 mm of the center', () => {
    expect(centerSnapMm).toBe(0.6)
    expect(snapOffsetToAxes([0.4, 3])).toEqual([0, 3])
    expect(snapOffsetToAxes([-2, -0.6])).toEqual([-2, 0])
    expect(snapOffsetToAxes([0.61, 0.61])).toEqual([0.61, 0.61])
  })

  it('rejects a point closer than 0.05 mm to the edge', () => {
    const nearEdge: Vec2[][] = [[[0, 15.97]]]
    expect(contoursFit(nearEdge, profile)).toBe(false)
    const inside: Vec2[][] = [[[0, 15.9]]]
    expect(contoursFit(inside, profile)).toBe(true)
  })
})
