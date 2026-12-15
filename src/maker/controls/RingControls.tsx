import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Ring } from '../../domain/token-design'
import { NumericField } from './NumericField'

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
      {ring.enabled ? (
        <div className="grid gap-2">
          <NumberRow id="ring-width" label="Largura do anel" min={0.6} step={0.1} value={ring.widthMm} onChange={(widthMm) => onChange({ ...ring, widthMm })} />
          <NumberRow id="ring-padding" label="Recuo do anel" min={0} step={0.1} value={ring.insetMm} onChange={(insetMm) => onChange({ ...ring, insetMm })} />
        </div>
      ) : null}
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
      <NumericField id={id} className="w-28" min={min} step={step} value={value} onCommit={onChange} />
    </div>
  )
}
