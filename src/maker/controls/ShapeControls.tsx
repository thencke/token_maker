import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NumericField } from './NumericField'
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

function ShapeIcon({ shape }: { shape: Shape }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <path d={shapePath(shape)} fill="currentColor" />
    </svg>
  )
}

function shapePath(shape: Shape): string {
  switch (shape) {
    case 'circle':
      return 'M8 2.1a5.9 5.9 0 1 1 0 11.8a5.9 5.9 0 1 1 0-11.8'
    case 'square':
      return 'M3.1 3.1h9.8v9.8H3.1z'
    case 'triangle':
    case 'pentagon':
    case 'hexagon':
    case 'heptagon':
    case 'octagon':
      return polygonPath(shape)
    default: {
      const unreachable: never = shape
      return unreachable
    }
  }
}

function polygonPath(shape: 'triangle' | 'pentagon' | 'hexagon' | 'heptagon' | 'octagon'): string {
  const sides = { triangle: 3, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 }[shape]
  const offset = shape === 'hexagon' ? Math.PI / 6 : Math.PI / 2
  const radius = 6.4
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = offset + (index * Math.PI * 2) / sides
    const x = 8 + Math.cos(angle) * radius
    const y = 8 - Math.sin(angle) * radius
    return `${x.toFixed(2)} ${y.toFixed(2)}`
  })
  return `M${points.join('L')}Z`
}

export function ShapeControls({ shape, cornerRadiusMm, maxCornerRadiusMm, onChange, onCornerRadius }: ShapeControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Formato</legend>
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
            <ShapeIcon shape={option} />
            {labels[option]}
          </Button>
        ))}
      </div>
      {shape === 'square' || shape === 'triangle' ? (
        <div className="mt-2 flex items-center justify-between gap-3">
          <Label htmlFor="token-corner-radius">Raio do canto</Label>
          <NumericField
            id="token-corner-radius"
            className="w-28"
            min={0}
            max={maxCornerRadiusMm}
            step={0.5}
            value={cornerRadiusMm}
            onCommit={onCornerRadius}
          />
        </div>
      ) : null}
    </fieldset>
  )
}
