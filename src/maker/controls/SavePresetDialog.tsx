import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ModelPreset } from '../../domain/preset-storage'
import { normalizePresetName, presetNameKey } from '../../domain/preset-storage'

interface SavePresetDialogProps {
  open: boolean
  presets: ModelPreset[]
  initialName?: string
  onCancel: () => void
  onConfirm: (name: string, overwrite: boolean) => void
}

export function SavePresetDialog({ open, presets, initialName = '', onCancel, onConfirm }: SavePresetDialogProps) {
  const [name, setName] = useState(initialName)
  const [confirmOverwrite, setConfirmOverwrite] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setName(initialName)
    setConfirmOverwrite(false)
    setError(null)
  }, [open, initialName])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onCancel])

  if (!open) return null

  const trimmed = normalizePresetName(name)
  const collision = presets.find((preset) => preset.nameKey === presetNameKey(trimmed))

  function submit() {
    if (!trimmed) {
      setError('Informe um nome válido para o modelo.')
      setConfirmOverwrite(false)
      return
    }
    if (collision && !confirmOverwrite) {
      setConfirmOverwrite(true)
      setError(`Já existe “${collision.displayName}”. Confirme para substituir.`)
      return
    }
    onConfirm(trimmed, Boolean(collision))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-preset-title"
        className="grid w-full max-w-md gap-4 rounded-xl border bg-background p-4 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="grid gap-1">
          <h2 id="save-preset-title" className="text-lg font-semibold">
            Salvar modelo
          </h2>
          <p className="text-sm text-muted-foreground">Dê um nome ou escolha um existente para substituir.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="preset-name">Nome</Label>
          <Input
            id="preset-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setConfirmOverwrite(false)
              setError(null)
            }}
            autoFocus
          />
        </div>
        {presets.length > 0 ? (
          <div className="grid gap-2">
            <Label>Modelos existentes</Label>
            <ul className="max-h-40 overflow-y-auto rounded-lg border p-1">
              {presets.map((preset) => (
                <li key={preset.id}>
                  <button
                    type="button"
                    className="w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                    onClick={() => {
                      setName(preset.displayName)
                      setConfirmOverwrite(false)
                      setError(null)
                    }}
                  >
                    {preset.displayName}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="button" onClick={submit}>
            {confirmOverwrite ? 'Substituir' : 'Salvar'}
          </Button>
        </div>
      </div>
    </div>
  )
}
