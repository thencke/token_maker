import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { commitSize, commitThickness } from '../../domain/validate'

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
    <div className="grid grid-cols-3 gap-3">
      <div className="grid gap-2">
        <Label htmlFor="token-width">Largura</Label>
        <Input
          id="token-width"
          type="number"
          min={18}
          max={250}
          step={1}
          value={widthMm}
          onChange={(event) => onWidth(commitSize(widthMm, Number(event.target.value)))}
        />
        <p className="text-xs text-muted-foreground">18 a 250 mm, o lado da mesa</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-height">Altura</Label>
        <Input
          id="token-height"
          type="number"
          min={18}
          max={250}
          step={1}
          value={heightMm}
          onChange={(event) => onHeight(commitSize(heightMm, Number(event.target.value)))}
        />
        <p className="text-xs text-muted-foreground">Altura da face, 18 a 250 mm</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-thickness">Espessura</Label>
        <Input
          id="token-thickness"
          type="number"
          min={1.6}
          max={8}
          step={0.2}
          value={thicknessMm}
          onChange={(event) => onThickness(commitThickness(thicknessMm, Number(event.target.value)))}
        />
        <p className="text-xs text-muted-foreground">1,6 a 8 mm</p>
      </div>
    </div>
  )
}
