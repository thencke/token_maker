import { cloneTokenDesign } from './design-equality'
import { parseTokenDesign } from './preset-parse'
import type { TokenDesign } from './token-design'

export const STORAGE_KEY = 'token-maker.presets.v1'

export interface ModelPreset {
  id: string
  displayName: string
  nameKey: string
  savedAt: string
  design: TokenDesign
}

export type StorageResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: 'empty-name' | 'needs-overwrite' | 'read-error' | 'write-error' | 'not-found'; message: string }

interface PresetStoreDocument {
  version: 1
  presets: StoredPreset[]
}

interface StoredPreset {
  id: string
  displayName: string
  nameKey: string
  savedAt: string
  design: unknown
}

export function normalizePresetName(raw: string): string {
  return raw.trim()
}

export function presetNameKey(displayName: string): string {
  return normalizePresetName(displayName).toLowerCase()
}

export function listPresets(storage: Storage = localStorage): StorageResult<ModelPreset[]> {
  const loaded = readDocument(storage)
  if (!loaded.ok) return loaded
  const presets: ModelPreset[] = []
  for (const item of loaded.value.presets) {
    const design = parseTokenDesign(item.design)
    if (!design) continue
    presets.push({
      id: item.id,
      displayName: item.displayName,
      nameKey: item.nameKey,
      savedAt: item.savedAt,
      design,
    })
  }
  presets.sort((a, b) => (a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0))
  return { ok: true, value: presets }
}

export function getPreset(id: string, storage: Storage = localStorage): StorageResult<ModelPreset | null> {
  const listed = listPresets(storage)
  if (!listed.ok) return listed
  return { ok: true, value: listed.value.find((preset) => preset.id === id) ?? null }
}

export function savePreset(options: {
  name: string
  design: TokenDesign
  overwrite?: boolean
  storage?: Storage
}): StorageResult<ModelPreset> {
  const storage = options.storage ?? localStorage
  const displayName = normalizePresetName(options.name)
  if (!displayName) {
    return { ok: false, code: 'empty-name', message: 'Informe um nome válido para o modelo.' }
  }
  const nameKey = presetNameKey(displayName)
  const loaded = readDocument(storage)
  if (!loaded.ok) return loaded

  const existingIndex = loaded.value.presets.findIndex((preset) => preset.nameKey === nameKey)
  if (existingIndex >= 0 && !options.overwrite) {
    return {
      ok: false,
      code: 'needs-overwrite',
      message: 'Já existe um modelo com esse nome. Confirme para substituir.',
    }
  }

  const existing = existingIndex >= 0 ? loaded.value.presets[existingIndex] : null
  const nextPreset: StoredPreset = {
    id: existing?.id ?? crypto.randomUUID(),
    displayName: existing ? existing.displayName : displayName,
    nameKey,
    savedAt: new Date().toISOString(),
    design: cloneTokenDesign(options.design),
  }

  const presets = [...loaded.value.presets]
  if (existingIndex >= 0) {
    presets[existingIndex] = nextPreset
  } else {
    presets.push(nextPreset)
  }

  const written = writeDocument(storage, { version: 1, presets })
  if (!written.ok) return written

  const design = parseTokenDesign(nextPreset.design)
  if (!design) {
    return { ok: false, code: 'write-error', message: 'Não foi possível validar o modelo salvo.' }
  }
  return {
    ok: true,
    value: {
      id: nextPreset.id,
      displayName: nextPreset.displayName,
      nameKey: nextPreset.nameKey,
      savedAt: nextPreset.savedAt,
      design,
    },
  }
}

export function deletePreset(id: string, storage: Storage = localStorage): StorageResult<void> {
  const loaded = readDocument(storage)
  if (!loaded.ok) return loaded
  const presets = loaded.value.presets.filter((preset) => preset.id !== id)
  const written = writeDocument(storage, { version: 1, presets })
  if (!written.ok) return written
  return { ok: true, value: undefined }
}

function readDocument(storage: Storage): StorageResult<PresetStoreDocument> {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) return { ok: true, value: { version: 1, presets: [] } }
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || parsed.version !== 1 || !Array.isArray(parsed.presets)) {
      return {
        ok: false,
        code: 'read-error',
        message: 'Não foi possível ler os modelos salvos. Os dados parecem inválidos.',
      }
    }
    const presets: StoredPreset[] = []
    for (const item of parsed.presets) {
      if (!isRecord(item)) continue
      if (typeof item.id !== 'string' || typeof item.displayName !== 'string' || typeof item.nameKey !== 'string') continue
      if (typeof item.savedAt !== 'string') continue
      presets.push({
        id: item.id,
        displayName: item.displayName,
        nameKey: item.nameKey,
        savedAt: item.savedAt,
        design: item.design,
      })
    }
    return { ok: true, value: { version: 1, presets } }
  } catch {
    return {
      ok: false,
      code: 'read-error',
      message: 'Não foi possível ler os modelos salvos neste navegador.',
    }
  }
}

function writeDocument(storage: Storage, document: PresetStoreDocument): StorageResult<void> {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(document))
    return { ok: true, value: undefined }
  } catch {
    return {
      ok: false,
      code: 'write-error',
      message: 'Não foi possível salvar. O armazenamento local pode estar cheio ou bloqueado.',
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
