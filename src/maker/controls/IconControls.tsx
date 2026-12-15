import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { iconNames, type IconContent, type IconName } from '../../domain/token-design'
import { singleEmoji } from '../../geometry/emoji'

const labels: Record<IconName, string> = {
  star: 'Estrela',
  heart: 'Coração',
  shield: 'Escudo',
  bolt: 'Raio',
  skull: 'Caveira',
  check: 'Visto',
}

interface IconControlsProps {
  content: IconContent
  error: string | null
  onChange: (content: IconContent) => void
}

export function IconControls({ content, error, onChange }: IconControlsProps) {
  const hint = error ?? (content.emoji.trim() && !singleEmoji(content.emoji) ? 'Informe um único emoji.' : 'Um único emoji do conjunto incluído.')
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-3 gap-2">
        {iconNames.map((icon) => {
          const selected = content.icon === icon && !content.emoji.trim()
          return (
            <Button
              key={icon}
              type="button"
              size="sm"
              variant={selected ? 'default' : 'outline'}
              aria-pressed={selected}
              onClick={() => onChange({ ...content, icon, emoji: '' })}
            >
              {labels[icon]}
            </Button>
          )
        })}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="token-emoji">Ou use um emoji</Label>
        <Input
          id="token-emoji"
          value={content.emoji}
          placeholder="🙂"
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange({ ...content, emoji: event.target.value })}
        />
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  )
}
