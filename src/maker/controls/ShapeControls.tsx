import { Button } from '@/components/ui/button'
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
  onChange: (shape: Shape) => void
}

export function ShapeControls({ shape, onChange }: ShapeControlsProps) {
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
    </fieldset>
  )
}
