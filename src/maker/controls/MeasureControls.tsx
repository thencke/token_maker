import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { commitSize, commitThickness } from '../../domain/validate'

interface MeasureControlsProps {
  sizeMm: number
  thicknessMm: number
  onSize: (sizeMm: number) => void
  onThickness: (thicknessMm: number) => void
}

export function MeasureControls({ sizeMm, thicknessMm, onSize, onThickness }: MeasureControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="grid gap-2">
        <Label htmlFor="token-size">Diâmetro</Label>
        <Input
          id="token-size"
          type="number"
          min={18}
          max={80}
          step={1}
          value={sizeMm}
          onChange={(event) => onSize(commitSize(sizeMm, Number(event.target.value)))}
        />
        <p className="text-xs text-muted-foreground">Diâmetro da ficha, de 18 a 80 mm</p>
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
