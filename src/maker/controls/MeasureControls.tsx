import { Label } from '@/components/ui/label'
import { commitSize, commitThickness } from '../../domain/validate'
import { NumericField } from './NumericField'

interface MeasureControlsProps {
  widthMm: number
  heightMm: number
  thicknessMm: number
  onWidth: (widthMm: number) => void
  onHeight: (heightMm: number) => void
  onThickness: (thicknessMm: number) => void
}

export function MeasureControls({ widthMm, heightMm, thicknessMm, onWidth, onHeight, onThickness }: MeasureControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Medidas</legend>
      <div className="grid grid-cols-3 gap-3">
      <div className="grid gap-2">
        <Label htmlFor="token-width">Largura</Label>
        <NumericField id="token-width" min={18} max={250} step={1} value={widthMm} onCommit={(next) => onWidth(commitSize(widthMm, next))} />
        <p className="text-xs text-muted-foreground">18 a 250 mm, o lado da mesa</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-height">Altura</Label>
        <NumericField id="token-height" min={18} max={250} step={1} value={heightMm} onCommit={(next) => onHeight(commitSize(heightMm, next))} />
        <p className="text-xs text-muted-foreground">Altura da face, 18 a 250 mm</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-thickness">Espessura</Label>
        <NumericField
          id="token-thickness"
          min={1.6}
          max={8}
          step={0.2}
          value={thicknessMm}
          onCommit={(next) => onThickness(commitThickness(thicknessMm, next))}
        />
        <p className="text-xs text-muted-foreground">1,6 a 8 mm</p>
      </div>
      </div>
    </fieldset>
  )
}
