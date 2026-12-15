import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { filamentCatalog } from '../../domain/filament-catalog'
import type { FilamentColor } from '../../domain/token-design'

interface ColorControlsProps {
  baseColor: FilamentColor
  detailColor: FilamentColor
  onBase: (color: FilamentColor) => void
  onDetail: (color: FilamentColor) => void
}

export function ColorControls({ baseColor, detailColor, onBase, onDetail }: ColorControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Cores do filamento</legend>
      <ColorSelect id="base-colour" label="Base" color={baseColor} onChange={onBase} />
      <ColorSelect id="detail-colour" label="Detalhe" color={detailColor} onChange={onDetail} />
    </fieldset>
  )
}

function ColorSelect({
  id,
  label,
  color,
  onChange,
}: {
  id: string
  label: string
  color: FilamentColor
  onChange: (color: FilamentColor) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <span className="size-4 shrink-0 rounded-full border" style={{ backgroundColor: color.hex }} />
        <Select
          value={color.hex}
          onValueChange={(value) => {
            const next = filamentCatalog.find((entry) => entry.hex === value)
            if (next) onChange(next)
          }}
        >
          <SelectTrigger id={id} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {filamentCatalog.map((entry) => (
              <SelectItem key={entry.hex} value={entry.hex}>
                <span className="size-3.5 shrink-0 rounded-sm border border-black/20" style={{ backgroundColor: entry.hex }} aria-hidden />
                {entry.name} {entry.hex}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
