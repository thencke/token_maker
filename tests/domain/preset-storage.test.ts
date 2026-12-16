import { beforeEach, describe, expect, it } from 'vitest'
import { createDefaultTokenDesign } from '../../src/domain/token-design'
import {
  STORAGE_KEY,
  deletePreset,
  listPresets,
  normalizePresetName,
  savePreset,
} from '../../src/domain/preset-storage'

class MemoryStorage implements Storage {
  private data = new Map<string, string>()

  get length() {
    return this.data.size
  }

  clear() {
    this.data.clear()
  }

  getItem(key: string) {
    return this.data.has(key) ? (this.data.get(key) ?? null) : null
  }

  key(index: number) {
    return [...this.data.keys()][index] ?? null
  }

  removeItem(key: string) {
    this.data.delete(key)
  }

  setItem(key: string, value: string) {
    this.data.set(key, value)
  }
}

class FailingStorage extends MemoryStorage {
  setItem(): void {
    throw new DOMException('quota', 'QuotaExceededError')
  }
}

describe('preset storage', () => {
  let storage: MemoryStorage

  beforeEach(() => {
    storage = new MemoryStorage()
  })

  it('normalizes names and rejects empty', () => {
    expect(normalizePresetName('  Ficha  ')).toBe('Ficha')
    const empty = savePreset({ name: '   ', design: createDefaultTokenDesign(), storage })
    expect(empty.ok).toBe(false)
    if (!empty.ok) expect(empty.code).toBe('empty-name')
  })

  it('saves, lists, overwrites, and deletes', () => {
    const design = createDefaultTokenDesign()
    design.thicknessMm = 4
    const created = savePreset({ name: 'Ficha ferramentas', design, storage })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    const listed = listPresets(storage)
    expect(listed.ok).toBe(true)
    if (!listed.ok) return
    expect(listed.value).toHaveLength(1)
    expect(listed.value[0].displayName).toBe('Ficha ferramentas')
    expect(listed.value[0].design.thicknessMm).toBe(4)

    const collision = savePreset({ name: 'ficha FERRAMENTAS', design: createDefaultTokenDesign(), storage })
    expect(collision.ok).toBe(false)
    if (!collision.ok) expect(collision.code).toBe('needs-overwrite')

    const overwritten = savePreset({
      name: 'ficha ferramentas',
      design: { ...createDefaultTokenDesign(), thicknessMm: 2 },
      overwrite: true,
      storage,
    })
    expect(overwritten.ok).toBe(true)
    if (!overwritten.ok) return
    expect(overwritten.value.id).toBe(created.value.id)
    expect(overwritten.value.design.thicknessMm).toBe(2)

    const removed = deletePreset(created.value.id, storage)
    expect(removed.ok).toBe(true)
    const after = listPresets(storage)
    expect(after.ok && after.value).toEqual([])
  })

  it('does not pretend success when write fails', () => {
    const failing = new FailingStorage()
    const result = savePreset({ name: 'Temp', design: createDefaultTokenDesign(), storage: failing })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe('write-error')
    expect(failing.getItem(STORAGE_KEY)).toBeNull()
  })
})
