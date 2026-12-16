import type { TokenDesign } from './token-design'

export function cloneTokenDesign(design: TokenDesign): TokenDesign {
  return structuredClone(design)
}

export function designEquals(a: TokenDesign, b: TokenDesign): boolean {
  return stableSerialize(a) === stableSerialize(b)
}

function stableSerialize(value: unknown): string {
  return JSON.stringify(sortKeys(value))
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeys)
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortKeys(record[key])
    }
    return sorted
  }
  return value
}
