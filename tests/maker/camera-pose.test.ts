import { describe, expect, it } from 'vitest'
import { defaultCameraPose, poseDistance } from '../../src/maker/preview/camera-pose'

describe('defaultCameraPose', () => {
  it('looks at the principal face from +Z', () => {
    const pose = defaultCameraPose('principal')
    expect(pose.position.z).toBeGreaterThan(pose.target.z)
    expect(pose.up).toEqual({ x: 0, y: 1, z: 0 })
  })

  it('looks at the opposite face from -Z with the same distance', () => {
    const principal = defaultCameraPose('principal')
    const opposite = defaultCameraPose('opposite')
    expect(opposite.position.z).toBeLessThan(opposite.target.z)
    expect(poseDistance(opposite)).toBeCloseTo(poseDistance(principal))
    expect(opposite.up).toEqual({ x: 0, y: 1, z: 0 })
  })
})
