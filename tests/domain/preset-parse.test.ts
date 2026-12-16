import { describe, expect, it } from 'vitest'
import { parseTokenDesign } from '../../src/domain/preset-parse'
import { createDefaultTokenDesign } from '../../src/domain/token-design'

describe('parseTokenDesign', () => {
  it('accepts a JSON round-trip of the default design', () => {
    const design = createDefaultTokenDesign()
    const parsed = parseTokenDesign(JSON.parse(JSON.stringify(design)))
    expect(parsed).toEqual(design)
  })

  it('rejects missing shape and bad content kind', () => {
    const design = createDefaultTokenDesign()
    const withoutShape = { ...design, shape: undefined }
    expect(parseTokenDesign(withoutShape)).toBeNull()

    const badContent = {
      ...design,
      principal: {
        ...design.principal,
        elements: [{ ...design.principal.elements[0], content: { kind: 'nope' } }],
      },
    }
    expect(parseTokenDesign(badContent)).toBeNull()
  })
})
