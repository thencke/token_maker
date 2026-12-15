import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { textFonts, type TextContent, type TextFont } from '../../domain/token-design'

const textFontLabels: Record<TextFont, string> = {
  sans: 'Sans suave',
  dots: 'Matriz de pontos',
  lobster: 'Lobster',
  'luckiest-guy': 'Luckiest Guy',
  margarine: 'Margarine',
  'uncial-antiqua': 'Uncial Antiqua',
}

interface TextControlsProps {
  content: TextContent
  onChange: (content: TextContent) => void
}

export function TextControls({ content, onChange }: TextControlsProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,16rem)]">
      <div className="grid gap-2">
        <Label htmlFor="token-label">Texto</Label>
        <textarea
          id="token-label"
          rows={3}
          value={content.label}
          onChange={(event) => onChange({ ...content, label: event.target.value })}
          className="min-h-20 w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
        <p className="text-xs text-muted-foreground">Quebra no espaço para caber na ficha</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-font">Fonte</Label>
        <Select
          value={content.font}
          itemToStringLabel={(font) => textFontLabels[textFontFrom(String(font))]}
          onValueChange={(value) => onChange({ ...content, font: textFontFrom(value) })}
        >
          <SelectTrigger id="token-font" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {textFonts.map((font) => (
              <SelectItem key={font} value={font}>
                {textFontLabels[font]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

function textFontFrom(value: string | null): TextFont {
  switch (value) {
    case 'sans':
    case 'dots':
    case 'lobster':
    case 'luckiest-guy':
    case 'margarine':
    case 'uncial-antiqua':
      return value
    default:
      return 'sans'
  }
}
