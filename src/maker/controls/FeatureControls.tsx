import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { detailHeights, featureStyles, type DetailHeight, type FeatureStyle } from '../../domain/token-design'

const labels: Record<FeatureStyle, string> = {
  raised: 'Relevo',
  flush: 'Nivelado',
  engraved: 'Baixo-relevo',
}

interface FeatureControlsProps {
  featureStyle: FeatureStyle
  detailHeightMm: DetailHeight
  onStyle: (featureStyle: FeatureStyle) => void
  onHeight: (detailHeightMm: DetailHeight) => void
}

export function FeatureControls({ featureStyle, detailHeightMm, onStyle, onHeight }: FeatureControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Estilo do detalhe</legend>
      <div className="grid grid-cols-3 gap-2">
        {featureStyles.map((style) => (
          <Button
            key={style}
            type="button"
            size="sm"
            variant={featureStyle === style ? 'default' : 'outline'}
            aria-pressed={featureStyle === style}
            onClick={() => onStyle(style)}
          >
            {labels[style]}
          </Button>
        ))}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="detail-depth">Altura</Label>
        <Select value={String(detailHeightMm)} onValueChange={(value) => onHeight(Number(value) as DetailHeight)}>
          <SelectTrigger id="detail-depth" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {detailHeights.map((height) => (
              <SelectItem key={height} value={String(height)}>
                {height.toFixed(1)} mm
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </fieldset>
  )
}
