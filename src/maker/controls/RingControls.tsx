import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Ring } from '../../domain/token-design'

interface RingControlsProps {
  ring: Ring
  onChange: (ring: Ring) => void
}

export function RingControls({ ring, onChange }: RingControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Anel decorativo</legend>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="token-ring">Incluir anel</Label>
        <Switch
          id="token-ring"
          checked={ring.enabled}
          onCheckedChange={(checked) => onChange({ ...ring, enabled: checked })}
        />
      </div>
      <p className="text-xs text-muted-foreground">O afastamento do conteúdo é medido a partir da borda.</p>
      {ring.enabled ? (
        <div className="grid gap-2">
          <NumberRow id="ring-width" label="Largura do anel" min={0.6} step={0.1} value={ring.widthMm} onChange={(widthMm) => onChange({ ...ring, widthMm })} />
          <NumberRow id="ring-padding" label="Recuo do anel" min={0} step={0.1} value={ring.insetMm} onChange={(insetMm) => onChange({ ...ring, insetMm })} />
        </div>
      ) : null}
      <NumberRow
        id="content-padding"
        label="Afastamento do conteúdo"
        min={0}
        step={0.1}
        value={ring.contentPaddingMm}
        onChange={(contentPaddingMm) => onChange({ ...ring, contentPaddingMm })}
      />
    </fieldset>
  )
}

function NumberRow({
  id,
  label,
  value,
  min,
  step,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        className="w-28"
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}
