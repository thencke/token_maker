import { describe, expect, it } from 'vitest'
import {
  defaultGoogleStyle,
  googleFamiliesFromPayload,
  searchFamilies,
  type GoogleFamily,
} from '../../src/geometry/google-fonts'

const families: GoogleFamily[] = [
  { id: 'prosa', family: 'Prosa', styles: ['normal'], weights: [400] },
  { id: 'oswald', family: 'Oswald', styles: ['normal'], weights: [200, 400, 700] },
  { id: 'ostend', family: 'Ostend', styles: ['normal'], weights: [400] },
  ...Array.from({ length: 25 }, (_, index) => ({
    id: `ost-${index}`,
    family: `Ost ${String.fromCharCode(97 + (index % 26))}${index}`,
    styles: ['normal'] as Array<'normal' | 'italic'>,
    weights: [400],
  })),
]

describe('google font catalog', () => {
  it('filters, ranks, and caps search results', () => {
    expect(searchFamilies(families, ' o ')).toEqual([])
    const ranked = searchFamilies(
      families.filter((family) => ['prosa', 'oswald', 'ostend'].includes(family.id)),
      'os',
    )
    expect(ranked.map((family) => family.family)).toEqual(['Ostend', 'Oswald', 'Prosa'])
    expect(searchFamilies(families, 'os')).toHaveLength(20)
  })

  it('keeps google families and chooses regular upright', () => {
    const parsed = googleFamiliesFromPayload([
      { type: 'other', id: 'local', family: 'Local', styles: ['normal'], weights: [400] },
      { type: 'google', id: 'oswald', family: 'Oswald', styles: ['normal'], weights: [200, 400, 700] },
      { type: 'google', id: 'italic-only', family: 'Italic Only', styles: ['italic'], weights: [700] },
    ])
    expect(parsed.map((family) => family.id)).toEqual(['oswald', 'italic-only'])
    expect(defaultGoogleStyle(parsed[0])).toEqual({ style: 'normal', weight: 400 })
    expect(defaultGoogleStyle(parsed[1])).toEqual({ style: 'italic', weight: 700 })
  })
})
