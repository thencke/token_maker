import type { FaceSide } from '../../domain/token-design'

export type Vec3 = { x: number; y: number; z: number }

export type CameraPose = {
  position: Vec3
  target: Vec3
  up: Vec3
}

const VIEW_DIAMETER = 96
const VIEW_DISTANCE = VIEW_DIAMETER * 1.3
const PRINCIPAL_TARGET_Z = 2
const OPPOSITE_TARGET_Z = 0
const UP: Vec3 = { x: 0, y: 1, z: 0 }

export function defaultCameraPose(face: FaceSide): CameraPose {
  switch (face) {
    case 'principal':
      return {
        position: { x: 0, y: 0, z: PRINCIPAL_TARGET_Z + VIEW_DISTANCE },
        target: { x: 0, y: 0, z: PRINCIPAL_TARGET_Z },
        up: UP,
      }
    case 'opposite':
      return {
        position: { x: 0, y: 0, z: OPPOSITE_TARGET_Z - VIEW_DISTANCE },
        target: { x: 0, y: 0, z: OPPOSITE_TARGET_Z },
        up: UP,
      }
    default: {
      const unreachable: never = face
      return unreachable
    }
  }
}

export function poseDistance(pose: CameraPose): number {
  const dx = pose.position.x - pose.target.x
  const dy = pose.position.y - pose.target.y
  const dz = pose.position.z - pose.target.z
  return Math.hypot(dx, dy, dz)
}
