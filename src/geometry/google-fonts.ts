import opentype from 'opentype.js'
import type { RemoteFont } from '../domain/token-design'

export interface GoogleFamily {
  id: string
  family: string
  styles: Array<'normal' | 'italic'>
  weights: number[]
}

const catalogUrl = 'https://api.fontsource.org/v1/fonts'
const loadedFonts = new Map<string, Promise<opentype.Font>>()

export function clearGoogleFontCache(): void {
  loadedFonts.clear()
}

export async function loadGoogleCatalog(fetchImpl: typeof fetch = fetch): Promise<GoogleFamily[]> {
  const response = await fetchImpl(catalogUrl)
  if (!response.ok) throw new Error('catalog')
  return googleFamiliesFromPayload(await response.json())
}

export function googleFamiliesFromPayload(payload: unknown): GoogleFamily[] {
  if (!Array.isArray(payload)) throw new Error('catalog')
  const families: GoogleFamily[] = []
  for (const item of payload) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    if (row.type !== 'google') continue
    if (typeof row.id !== 'string' || row.id.length === 0) continue
    if (typeof row.family !== 'string' || row.family.length === 0) continue
    const styles = Array.isArray(row.styles)
      ? row.styles.filter((style): style is 'normal' | 'italic' => style === 'normal' || style === 'italic')
      : []
    const weights = Array.isArray(row.weights) ? row.weights.filter((weight): weight is number => Number.isInteger(weight)) : []
    if (styles.length === 0 || weights.length === 0) continue
    families.push({ id: row.id, family: row.family, styles, weights })
  }
  return families
}

export function searchFamilies(families: GoogleFamily[], query: string): GoogleFamily[] {
  const text = query.trim().toLocaleLowerCase('pt')
  if (text.length < 2) return []
  const ranked = families
    .map((family) => {
      const name = family.family.toLocaleLowerCase('pt')
      if (name.startsWith(text)) return { family, rank: 0 }
      if (name.includes(text)) return { family, rank: 1 }
      return null
    })
    .filter((entry): entry is { family: GoogleFamily; rank: number } => entry !== null)
  ranked.sort((left, right) => left.rank - right.rank || left.family.family.localeCompare(right.family.family, 'pt'))
  return ranked.slice(0, 20).map((entry) => entry.family)
}

export function defaultGoogleStyle(family: GoogleFamily): { style: 'normal' | 'italic'; weight: number } {
  const style = family.styles.includes('normal') ? 'normal' : family.styles[0]
  const weight = family.weights.includes(400) ? 400 : family.weights[0]
  return { style, weight }
}

export function loadGoogleFont(remote: RemoteFont, fetchImpl: typeof fetch = fetch): Promise<opentype.Font> {
  if (remote.id.length === 0 || remote.family.length === 0) return Promise.reject(new Error('font'))
  if (remote.style !== 'normal' && remote.style !== 'italic') return Promise.reject(new Error('font'))
  if (!Number.isInteger(remote.weight) || remote.weight < 1 || remote.weight > 1000) return Promise.reject(new Error('font'))
  const key = `${remote.id}|${remote.style}|${remote.weight}`
  const cached = loadedFonts.get(key)
  if (cached) return cached
  const pending = downloadFont(remote, fetchImpl).catch((error: unknown) => {
    loadedFonts.delete(key)
    throw error
  })
  loadedFonts.set(key, pending)
  return pending
}

async function downloadFont(remote: RemoteFont, fetchImpl: typeof fetch): Promise<opentype.Font> {
  const detail = await fetchImpl(`${catalogUrl}/${remote.id}`)
  if (!detail.ok) throw new Error('font')
  const payload: unknown = await detail.json()
  const url = ttfUrl(payload, remote.style, remote.weight)
  const file = await fetchImpl(url)
  if (!file.ok) throw new Error('font')
  return opentype.parse(await file.arrayBuffer())
}

function ttfUrl(payload: unknown, style: 'normal' | 'italic', weight: number): string {
  if (!payload || typeof payload !== 'object') throw new Error('font')
  const variants = (payload as { variants?: unknown }).variants
  if (!variants || typeof variants !== 'object') throw new Error('font')
  const byWeight = (variants as Record<string, unknown>)[String(weight)]
  if (!byWeight || typeof byWeight !== 'object') throw new Error('font')
  const byStyle = (byWeight as Record<string, unknown>)[style]
  if (!byStyle || typeof byStyle !== 'object') throw new Error('font')
  const subsets = byStyle as Record<string, unknown>
  const subset = subsets.latin ?? Object.values(subsets)[0]
  if (!subset || typeof subset !== 'object') throw new Error('font')
  const url = (subset as { url?: { ttf?: unknown } }).url?.ttf
  if (typeof url !== 'string' || url.length === 0) throw new Error('font')
  return url
}
