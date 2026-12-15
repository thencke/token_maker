import { Button } from '@/components/ui/button'
import { addElement, maxElementsPerFace, type Content, type FaceDesign } from '../../domain/token-design'

interface ElementListProps {
  face: FaceDesign
  widthMm: number
  heightMm: number
  onChange: (face: FaceDesign) => void
}

const typeLabels: Record<Content['kind'], string> = {
  text: 'Texto',
  icon: 'Ícone',
  qr: 'QR',
  svg: 'SVG',
}

export function ElementList({ face, widthMm, heightMm, onChange }: ElementListProps) {
  const atLimit = face.elements.length >= maxElementsPerFace

  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2">
      {face.elements.map((element, index) => (
        <Button
          key={element.id}
          type="button"
          variant={element.id === face.activeElementId ? 'default' : 'outline'}
          aria-pressed={element.id === face.activeElementId}
          className="size-14 h-14 w-14 flex-col gap-0 rounded-lg px-1 text-[0.65rem] leading-none"
          onClick={() => onChange({ ...face, activeElementId: element.id })}
        >
          <span className="text-sm font-semibold">{index + 1}</span>
          {typeLabels[element.content.kind]}
        </Button>
      ))}
      <Button
        type="button"
        variant="outline"
        aria-label="Adicionar elemento"
        title={atLimit ? 'Uma face aceita até seis elementos.' : 'Adicionar elemento'}
        disabled={atLimit}
        className="size-14 h-14 w-14 rounded-lg border-dashed text-xl"
        onClick={() => {
          const next = addElement(face, widthMm, heightMm)
          if (next) onChange(next)
        }}
      >
        +
      </Button>
      {atLimit ? <p className="text-center text-[0.65rem] leading-tight text-muted-foreground">Uma face aceita até seis elementos.</p> : null}
    </div>
  )
}
