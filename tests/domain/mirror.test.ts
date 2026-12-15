import { describe, expect, it } from 'vitest'
import { initialTokenDesign, resolvedFace, setMirror } from '../../src/domain/token-design'

describe('mirror mode', () => {
  it('copies the principal face and keeps that copy after mirror turns off', () => {
    const custom = {
      ...initialTokenDesign,
      opposite: {
        ...initialTokenDesign.opposite,
        content: { kind: 'icon' as const, icon: 'star' as const, emoji: '' },
      },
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
      opposite: { ...released.opposite, content: { kind: 'text' as const, label: 'B', font: 'sans' as const } },
    }
    expect(edited.principal).toEqual(released.principal)
    expect(edited.opposite.content).not.toEqual(edited.principal.content)
  })
})
