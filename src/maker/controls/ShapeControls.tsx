import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { shapes, type Shape } from '../../domain/token-design'

const labels: Record<Shape, string> = {
  circle: 'Círculo',
  triangle: 'Triângulo',
  square: 'Quadrado',
  pentagon: 'Pentágono',
  hexagon: 'Hexágono',
  heptagon: 'Heptágono',
  octagon: 'Octógono',
}

interface ShapeControlsProps {
  shape: Shape
  cornerRadiusMm: number
  maxCornerRadiusMm: number
  onChange: (shape: Shape) => void
  onCornerRadius: (cornerRadiusMm: number) => void
}

export function ShapeControls({ shape, cornerRadiusMm, maxCornerRadiusMm, onChange, onCornerRadius }: ShapeControlsProps) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">Formato</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {shapes.map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant={shape === option ? 'default' : 'outline'}
            aria-pressed={shape === option}
            onClick={() => onChange(option)}
          >
            {labels[option]}
          </Button>
        ))}
      </div>
      {shape === 'square' || shape === 'triangle' ? (
        <div className="mt-2 flex items-center justify-between gap-3">
          <Label htmlFor="token-corner-radius">Raio do canto</Label>
          <Input
            id="token-corner-radius"
            className="w-28"
            type="number"
            min={0}
            max={maxCornerRadiusMm}
            step={0.5}
            value={cornerRadiusMm}
            onChange={(event) => onCornerRadius(Number(event.target.value))}
          />
        </div>
      ) : null}
    </fieldset>
  )
}
