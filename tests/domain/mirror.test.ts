import { describe, expect, it } from 'vitest'
import { initialTokenDesign, resolvedFace, setMirror, withSoleElement } from '../../src/domain/token-design'

describe('mirror mode', () => {
  it('copies the principal face and keeps that copy after mirror turns off', () => {
    const custom = {
      ...initialTokenDesign,
      opposite: withSoleElement(initialTokenDesign.opposite, { content: { kind: 'icon', icon: 'star', emoji: '' } }),
    }
    const mirrored = setMirror(custom, true)
    expect(mirrored.mirror).toBe(true)
    expect(mirrored.activeFace).toBe('principal')
    expect(mirrored.opposite).toEqual(mirrored.principal)
    expect(resolvedFace(mirrored, 'opposite')).toEqual(mirrored.principal)

    const released = setMirror(mirrored, false)
    expect(released.mirror).toBe(false)
    expect(released.opposite).toEqual(released.principal)
    const edited = {
      ...released,
      opposite: withSoleElement(released.opposite, { content: { kind: 'text', label: 'B', font: 'sans', fontSizeMm: 6 } }),
    }
    expect(edited.principal).toEqual(released.principal)
    expect(edited.opposite.elements[0]?.content).not.toEqual(edited.principal.elements[0]?.content)
  })

  it('copies element offsets and lets the opposite face diverge after mirror turns off', () => {
    const shifted = {
      ...initialTokenDesign,
      principal: {
        ...initialTokenDesign.principal,
        elements: initialTokenDesign.principal.elements.map((element) => ({ ...element, offsetYmm: 6 })),
      },
    }
    const mirrored = setMirror(shifted, true)
    expect(mirrored.opposite.elements[0]?.offsetYmm).toBe(6)
    const released = setMirror(mirrored, false)
    const edited = {
      ...released,
      opposite: {
        ...released.opposite,
        elements: released.opposite.elements.map((element) => ({ ...element, offsetYmm: -4 })),
      },
    }
    expect(edited.principal.elements[0]?.offsetYmm).toBe(6)
    expect(edited.opposite.elements[0]?.offsetYmm).toBe(-4)
  })

  it('copies scales and lets the opposite face diverge after mirror turns off', () => {
    const scaled = {
      ...initialTokenDesign,
      principal: {
        ...initialTokenDesign.principal,
        elements: initialTokenDesign.principal.elements.map((element) => ({ ...element, scaleX: 2, scaleY: 1.5 })),
      },
    }
    const mirrored = setMirror(scaled, true)
    expect(mirrored.opposite.elements[0]?.scaleX).toBe(2)
    expect(mirrored.opposite.elements[0]?.scaleY).toBe(1.5)
    const released = setMirror(mirrored, false)
    const edited = {
      ...released,
      opposite: {
        ...released.opposite,
        elements: released.opposite.elements.map((element) => ({ ...element, scaleX: 1, scaleY: 1 })),
      },
    }
    expect(edited.principal.elements[0]?.scaleX).toBe(2)
    expect(edited.principal.elements[0]?.scaleY).toBe(1.5)
  })
})
