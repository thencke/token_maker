import { describe, expect, it } from 'vitest'
import { addElement, initialTokenDesign, removeElement } from '../../src/domain/token-design'
import { commitElementPadding } from '../../src/domain/validate'

describe('face elements', () => {
  it('appends an empty centered text and selects it', () => {
    const next = addElement(initialTokenDesign.principal, 32, 32)
    expect(next).not.toBeNull()
    expect(next?.elements).toHaveLength(2)
    expect(next?.elements[1]?.content).toEqual({ kind: 'text', label: '', font: 'sans' })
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
