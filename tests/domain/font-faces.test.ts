import { describe, expect, it } from 'vitest'
import {
  createFaceElement,
  initialTokenDesign,
  setMirror,
  type RemoteFont,
  type TextFont,
} from '../../src/domain/token-design'

const remote: RemoteFont = { id: 'oswald', family: 'Oswald', style: 'normal', weight: 700 }

function textElement(label: string, font: TextFont, remoteFont?: RemoteFont) {
  return createFaceElement({
    content: remoteFont ? { kind: 'text', label, font, fontSizeMm: 6, remoteFont } : { kind: 'text', label, font, fontSizeMm: 6 },
  })
}

describe('font faces', () => {
  it('keeps a font on each element and copies a remote font only through the mirror', () => {
    const gothic = textElement('A', 'gothic')
    const mono = textElement('B', 'monospace')
    const principal = { ...initialTokenDesign.principal, elements: [gothic, mono], activeElementId: gothic.id }
    const design = { ...initialTokenDesign, mirror: false, principal }
    expect(design.principal.elements.map((element) => element.content)).toEqual([
      { kind: 'text', label: 'A', font: 'gothic', fontSizeMm: 6 },
      { kind: 'text', label: 'B', font: 'monospace', fontSizeMm: 6 },
    ])

    const oppositeElement = textElement('C', 'sans', remote)
    const opposite = { ...design.opposite, elements: [oppositeElement], activeElementId: oppositeElement.id }
    const split = { ...design, opposite }
    expect(split.principal.elements[0]?.content).toEqual({ kind: 'text', label: 'A', font: 'gothic', fontSizeMm: 6 })
    expect(split.opposite.elements[0]?.content).toMatchObject({ remoteFont: remote })

    const mirroredSource = textElement('A', 'gothic', remote)
    const mirrored = setMirror(
      {
        ...split,
        principal: { ...split.principal, elements: [mirroredSource], activeElementId: mirroredSource.id },
      },
      true,
    )
    expect(mirrored.opposite.elements[0]?.content).toEqual(mirrored.principal.elements[0]?.content)
    expect(mirrored.opposite.elements[0]?.content).toMatchObject({ remoteFont: remote })
  })
})
