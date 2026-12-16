import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ModelPreset } from '../../domain/preset-storage'

export const NEW_MODEL_VALUE = '__new__'

interface PresetControlsProps {
  presets: ModelPreset[]
  activePresetId: string | null
  isDirty: boolean
  error: string | null
  onRequestSave: () => void
  onRequestNew: () => void
  onSelectPreset: (presetId: string) => void
  onSelectNew: () => void
  onDeleteActive: () => void
}

export function PresetControls({
  presets,
  activePresetId,
  isDirty,
  error,
  onRequestSave,
  onRequestNew,
  onSelectPreset,
  onSelectNew,
  onDeleteActive,
}: PresetControlsProps) {
  const selectValue = activePresetId ?? NEW_MODEL_VALUE
  const activeLabel =
    activePresetId === null
      ? 'Novo modelo'
      : (presets.find((preset) => preset.id === activePresetId)?.displayName ?? 'Modelo')

  return (
    <div className="mt-3 grid gap-2" data-preset-controls>
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid min-w-[12rem] flex-1 gap-1">
          <Label htmlFor="model-preset">Modelo salvo</Label>
          <Select
            value={selectValue}
            onValueChange={(value) => {
              if (value == null) return
              if (value === NEW_MODEL_VALUE) {
                onSelectNew()
                return
              }
              onSelectPreset(value)
            }}
          >
            <SelectTrigger
              id="model-preset"
              className="w-full min-w-[12rem]"
              data-dirty={isDirty ? 'true' : 'false'}
              aria-label={isDirty ? `${activeLabel} (não salvo)` : activeLabel}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NEW_MODEL_VALUE}>Novo modelo</SelectItem>
              {presets.map((preset) => (
                <SelectItem key={preset.id} value={preset.id}>
                  {preset.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="button" variant="outline" onClick={onRequestSave}>
          Salvar
        </Button>
        <Button type="button" variant="outline" onClick={onRequestNew}>
          Novo
        </Button>
        <Button type="button" variant="outline" disabled={!activePresetId} onClick={onDeleteActive}>
          Remover
        </Button>
      </div>
      {isDirty ? (
        <p className="text-xs text-muted-foreground" data-unsaved-indicator>
          Alterações não salvas
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
