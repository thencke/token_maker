import { BufferAttribute, BufferGeometry } from 'three'
import type { CrossSection, Mesh } from 'manifold-3d'
import {
  engravedInsertMm,
  faceHasFeature,
  faceSides,
  inwardPocketMm,
  resolvedFace,
  type FaceDesign,
  type FaceSide,
  type TokenDesign,
} from '../domain/token-design'
import { contentContours } from './content-shapes'
import { manifoldKernel, releaseManifold } from './manifold'
import { fitScaledPlacement, scaleContours, translateContours } from './placement'
import { insetOutline, mirrorPointsX, profilePoints, type Vec2 } from './profiles'

export interface TokenSolids {
  base: BufferGeometry
  detail: BufferGeometry
  union: BufferGeometry
}

export async function buildToken(design: TokenDesign): Promise<TokenSolids> {
  const kernel = await manifoldKernel()
  const { CrossSection, Manifold } = kernel
  const outer = profilePoints(design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm)
  const baseSection = new CrossSection([outer])
  let baseSolid = Manifold.extrude(baseSection, design.thicknessMm)
  let detailSolid: InstanceType<typeof Manifold> | null = null
  const sections: CrossSection[] = []

  const profile = profilePoints(design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm)

  for (const side of faceSides) {
    const face = resolvedFace(design, side)
    let contentSection: CrossSection | null = null
    for (const element of face.elements) {
      const usableWidth = Math.max(0.6, design.widthMm - element.contentPaddingMm * 2)
      const usableHeight = Math.max(0.6, design.heightMm - element.contentPaddingMm * 2)
      const contours = await contentContours(element.content, usableWidth, usableHeight)
      const fitted =
        element.content.kind === 'text'
          ? {
              offset: [element.offsetXmm, element.offsetYmm] satisfies Vec2,
              scale: [element.scaleX, element.scaleY] satisfies Vec2,
            }
          : fitScaledPlacement(contours, [element.scaleX, element.scaleY], [element.offsetXmm, element.offsetYmm], profile)
      const shifted = translateContours(scaleContours(contours, fitted.scale[0], fitted.scale[1]), fitted.offset)
      const placed = side === 'opposite' ? mirrorPointsX(shifted) : shifted
      if (placed.length === 0) continue
      const section = CrossSection.evenOdd(placed)
      if (!contentSection) {
        contentSection = section
        continue
      }
      const combined = contentSection.add(section)
      releaseManifold(contentSection)
      releaseManifold(section)
      contentSection = combined
    }
    const ringSection = ringBand(design, face, CrossSection)
    const detailSection = combineSections(ringSection, contentSection)
    if (!detailSection || detailSection.isEmpty()) {
      releaseManifold(detailSection)
      continue
    }
    sections.push(detailSection)
    const placedDetail = placeFace(design, side, face, detailSection, Manifold)
    detailSolid = unite(detailSolid, placedDetail.detail)
    if (placedDetail.pocket) {
      const carved = baseSolid.subtract(placedDetail.pocket)
      releaseManifold(baseSolid)
      releaseManifold(placedDetail.pocket)
      baseSolid = carved
    }
  }

  const lift = oppositeLift(design)
  if (lift > 0) {
    const liftedBase = baseSolid.translate(0, 0, lift)
    releaseManifold(baseSolid)
    baseSolid = liftedBase
    if (detailSolid) {
      const liftedDetail = detailSolid.translate(0, 0, lift)
      releaseManifold(detailSolid)
      detailSolid = liftedDetail
    }
  }

  const unionSolid = detailSolid ? baseSolid.add(detailSolid) : baseSolid
  const solids = {
    base: meshToGeometry(baseSolid.getMesh()),
    detail: detailSolid ? meshToGeometry(detailSolid.getMesh()) : emptyGeometry(),
    union: meshToGeometry(unionSolid.getMesh()),
  }
  releaseManifold(baseSolid)
  releaseManifold(detailSolid)
  if (unionSolid !== baseSolid) releaseManifold(unionSolid)
  for (const section of sections) releaseManifold(section)
  releaseManifold(baseSection)
  return solids
}

function oppositeLift(design: TokenDesign): number {
  const face = resolvedFace(design, 'opposite')
  if (face.featureStyle === 'raised' && faceHasFeature(face)) return face.detailHeightMm
  return 0
}

function placeFace(
  design: TokenDesign,
  side: FaceSide,
  face: FaceDesign,
  detailSection: CrossSection,
  Manifold: Awaited<ReturnType<typeof manifoldKernel>>['Manifold'],
): { detail: InstanceType<typeof Manifold>; pocket: InstanceType<typeof Manifold> | null } {
  const pocketMm = inwardPocketMm(design, side)
  const detailDepth = detailDepthMm(face, pocketMm)
  const z = faceOrigin(design.thicknessMm, side, face, pocketMm, detailDepth)
  const extruded = Manifold.extrude(detailSection, detailDepth)
  const detail = extruded.translate(0, 0, z)
  releaseManifold(extruded)
  if (face.featureStyle === 'raised' || pocketMm <= 0) return { detail, pocket: null }
  const pocketStart = side === 'principal' ? design.thicknessMm - pocketMm : 0
  const pocket = Manifold.extrude(detailSection, pocketMm).translate(0, 0, pocketStart)
  return { detail, pocket }
}

function detailDepthMm(face: FaceDesign, pocketMm: number): number {
  switch (face.featureStyle) {
    case 'raised':
      return face.detailHeightMm
    case 'flush':
      return pocketMm
    case 'engraved':
      return engravedInsertMm(face.detailHeightMm, pocketMm)
    default: {
      const unreachable: never = face.featureStyle
      return unreachable
    }
  }
}

function faceOrigin(thickness: number, side: FaceSide, face: FaceDesign, pocket: number, detailDepth: number): number {
  switch (side) {
    case 'principal':
      switch (face.featureStyle) {
        case 'raised':
          return thickness
        case 'flush':
        case 'engraved':
          return thickness - pocket
        default: {
          const unreachable: never = face.featureStyle
          return unreachable
        }
      }
    case 'opposite':
      switch (face.featureStyle) {
        case 'raised':
          return -face.detailHeightMm
        case 'engraved':
          return pocket - detailDepth
        case 'flush':
          return 0
        default: {
          const unreachable: never = face.featureStyle
          return unreachable
        }
      }
    default: {
      const unreachable: never = side
      return unreachable
    }
  }
}

function unite<T extends { add: (other: T) => T }>(current: T | null, next: T): T {
  if (!current) return next
  const combined = current.add(next)
  releaseManifold(current as unknown as Parameters<typeof releaseManifold>[0])
  releaseManifold(next as unknown as Parameters<typeof releaseManifold>[0])
  return combined
}

function combineSections(ring: CrossSection | null, content: CrossSection | null): CrossSection | null {
  if (ring && content) {
    const combined = ring.add(content)
    releaseManifold(ring)
    releaseManifold(content)
    return combined
  }
  return ring ?? content
}

function emptyGeometry(): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(0), 3))
  return geometry
}

function ringBand(
  design: TokenDesign,
  face: FaceDesign,
  CrossSection: {
    new (contours: Vec2[][]): CrossSection
    evenOdd(contours: Vec2[][]): CrossSection
  },
): CrossSection | null {
  if (!face.ring.enabled) return null
  const outerRing = insetOutline(design.shape, design.widthMm, design.heightMm, face.ring.insetMm, design.cornerRadiusMm)
  const innerRing = insetOutline(
    design.shape,
    design.widthMm,
    design.heightMm,
    face.ring.insetMm + face.ring.widthMm,
    design.cornerRadiusMm,
  )
  const outerSection = new CrossSection([outerRing])
  const innerSection = new CrossSection([innerRing])
  const band = outerSection.subtract(innerSection)
  releaseManifold(outerSection)
  releaseManifold(innerSection)
  return band
}

function meshToGeometry(mesh: Mesh): BufferGeometry {
  const geometry = new BufferGeometry()
  const stride = mesh.numProp
  const positions = new Float32Array(mesh.triVerts.length * 3)
  for (let index = 0; index < mesh.triVerts.length; index += 1) {
    const vertex = mesh.triVerts[index] * stride
    positions[index * 3] = mesh.vertProperties[vertex]
    positions[index * 3 + 1] = mesh.vertProperties[vertex + 1]
    positions[index * 3 + 2] = mesh.vertProperties[vertex + 2]
  }
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function geometryBounds(geometry: BufferGeometry): {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
} {
  const position = geometry.getAttribute('position')
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index)
    const y = position.getY(index)
    const z = position.getZ(index)
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
    minZ = Math.min(minZ, z)
    maxZ = Math.max(maxZ, z)
  }
  return { minX, maxX, minY, maxY, minZ, maxZ }
}
