import { describe, expect, it } from 'vitest'
import {
  addElement,
  duplicateAvailability,
  duplicateFaceElement,
  initialTokenDesign,
  maxElementsPerFace,
  removeElement,
  type FaceDesign,
  type FaceElement,
  type TokenDesign,
} from '../../src/domain/token-design'
import { commitElementPadding } from '../../src/domain/validate'

describe('face elements', () => {
  it('appends an empty centered text and selects it', () => {
    const next = addElement(initialTokenDesign.principal, 32, 32)
    expect(next).not.toBeNull()
    expect(next?.elements).toHaveLength(2)
    expect(next?.elements[1]?.content).toEqual({ kind: 'text', label: '', font: 'sans', fontSizeMm: 6 })
    expect(next?.elements[1]?.offsetXmm).toBe(0)
    expect(next?.elements[1]?.offsetYmm).toBe(0)
    expect(next?.activeElementId).toBe(next?.elements[1]?.id)
  })

  it('refuses a seventh element and keeps the six already there', () => {
    let face = initialTokenDesign.principal
    for (let count = face.elements.length; count < 6; count += 1) {
      const next = addElement(face, 32, 32)
      expect(next).not.toBeNull()
      face = next ?? face
    }
    expect(face.elements).toHaveLength(6)
    const ids = face.elements.map((element) => element.id)
    expect(addElement(face, 32, 32)).toBeNull()
    expect(face.elements.map((element) => element.id)).toEqual(ids)
  })

  it('removes the selected element and selects the one behind', () => {
    let face = initialTokenDesign.principal
    for (let count = face.elements.length; count < 4; count += 1) {
      face = addElement(face, 32, 32) ?? face
    }
    const ids = face.elements.map((element) => element.id)
    const removed = removeElement(face, ids[2])
    expect(removed.elements.map((element) => element.id)).toEqual([ids[0], ids[1], ids[3]])
    expect(removed.activeElementId).toBe(ids[1])
    expect(removed.elements[0]?.offsetXmm).toBe(face.elements[0]?.offsetXmm)
  })

  it('changes one padding without changing the other', () => {
    const face = addElement(initialTokenDesign.principal, 32, 32)
    expect(face).not.toBeNull()
    if (!face) return
    const [first, second] = face.elements
    const padding = commitElementPadding(second.contentPaddingMm, 6, 32, 32, face.ring)
    const next = {
      ...face,
      elements: face.elements.map((element) => (element.id === second.id ? { ...element, contentPaddingMm: padding } : element)),
    }
    expect(next.elements[0]?.contentPaddingMm).toBe(first.contentPaddingMm)
    expect(next.elements[1]?.contentPaddingMm).toBe(6)
    expect(commitElementPadding(4, 0, 32, 32, face.ring)).toBe(4)
    expect(commitElementPadding(4, 20, 32, 32, face.ring)).toBe(4)
    expect(commitElementPadding(4, 15.7, 32, 32, face.ring)).toBe(4)
  })
})

function withElements(elements: FaceElement[], activeElementId: string | null = elements[0]?.id ?? null): TokenDesign {
  return {
    ...initialTokenDesign,
    principal: { ...initialTokenDesign.principal, elements, activeElementId },
  }
}

function filledFace(count: number): FaceDesign {
  let face = initialTokenDesign.principal
  for (let index = face.elements.length; index < count; index += 1) {
    face = addElement(face, 32, 32) ?? face
  }
  return face
}

describe('duplicate face element', () => {
  it('inserts a clone after the source and leaves the other face untouched', () => {
    const source = initialTokenDesign.principal.elements[0]
    const design = withElements([
      {
        ...source,
        offsetXmm: 3,
        offsetYmm: -2,
        scaleX: 1.4,
        scaleY: 0.8,
        content: { kind: 'text', label: '+10', font: 'sans', fontSizeMm: 6, remoteFont: { id: 'oswald', family: 'Oswald', style: 'italic', weight: 700 } },
      },
    ])
    const next = duplicateFaceElement(design, 'element-1', 'same-face')
    const copy = next.principal.elements[1]
    expect(next.principal.elements).toHaveLength(2)
    expect(copy?.id).not.toBe('element-1')
    expect(next.principal.activeElementId).toBe(copy?.id)
    expect(copy).toMatchObject({ offsetXmm: 3, offsetYmm: -2, scaleX: 1, scaleY: 1 })
    expect(copy?.content).toEqual(design.principal.elements[0]?.content)
    expect(copy?.content).not.toBe(design.principal.elements[0]?.content)
    if (copy?.content.kind === 'text') copy.content.label = '+20'
    expect(design.principal.elements[0]?.content).toMatchObject({ kind: 'text', label: '+10' })
    expect(next.opposite).toBe(design.opposite)
    expect(duplicateFaceElement(design, 'missing', 'same-face')).toBe(design)
  })

  it('appends the clone on the other face and raises padding to that ring minimum', () => {
    const design: TokenDesign = {
      ...initialTokenDesign,
      opposite: {
        ...initialTokenDesign.opposite,
        ring: { enabled: true, widthMm: 2, insetMm: 4 },
      },
    }
    const next = duplicateFaceElement(design, 'element-1', 'other-face')
    const copy = next.opposite.elements[0]
    expect(next.activeFace).toBe('opposite')
    expect(next.principal.elements.map((element) => element.id)).toEqual(['element-1'])
    expect(next.principal.activeElementId).toBe('element-1')
    expect(next.principal.ring).toEqual(design.principal.ring)
    expect(next.opposite.ring).toEqual(design.opposite.ring)
    expect(next.opposite.featureStyle).toBe(design.opposite.featureStyle)
    expect(next.opposite.detailHeightMm).toBe(design.opposite.detailHeightMm)
    expect(copy?.contentPaddingMm).toBe(6)
    expect(copy?.id).not.toBe('element-1')
    expect(next.opposite.activeElementId).toBe(copy?.id)

    const oppositeEditing: TokenDesign = {
      ...initialTokenDesign,
      activeFace: 'opposite',
      opposite: { ...initialTokenDesign.opposite, elements: [initialTokenDesign.principal.elements[0]], activeElementId: 'element-1' },
      principal: filledFace(maxElementsPerFace),
    }
    expect(duplicateAvailability(oppositeEditing, 'element-1').otherFace).toEqual({
      enabled: false,
      reason: 'A face principal aceita até seis elementos.',
    })
  })

  it('refuses a full destination and mirrors a same-face copy onto both faces', () => {
    const full = withElements(filledFace(maxElementsPerFace).elements)
    expect(duplicateAvailability(full, 'element-1').sameFace).toEqual({
      enabled: false,
      reason: 'Uma face aceita até seis elementos.',
    })
    expect(duplicateFaceElement(full, 'element-1', 'same-face')).toBe(full)

    const mirrored: TokenDesign = { ...initialTokenDesign, mirror: true, opposite: initialTokenDesign.principal }
    expect(duplicateAvailability(mirrored, 'element-1').otherFace).toEqual({
      enabled: false,
      reason: 'A face oposta repete a face principal.',
    })
    expect(duplicateFaceElement(mirrored, 'element-1', 'other-face')).toBe(mirrored)
    const copied = duplicateFaceElement(mirrored, 'element-1', 'same-face')
    expect(copied.activeFace).toBe('principal')
    expect(copied.opposite.elements.map((element) => element.id)).toEqual(copied.principal.elements.map((element) => element.id))
    expect(copied.principal.elements).toHaveLength(2)

    let editing = filledFace(5)
    const other = filledFace(maxElementsPerFace)
    const split: TokenDesign = {
      ...initialTokenDesign,
      principal: editing,
      opposite: other,
    }
    const availability = duplicateAvailability(split, editing.activeElementId ?? 'element-1')
    expect(availability.sameFace.enabled).toBe(true)
    expect(availability.otherFace).toEqual({
      enabled: false,
      reason: 'A face oposta aceita até seis elementos.',
    })
  })
})
