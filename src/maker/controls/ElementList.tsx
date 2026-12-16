import { Button } from '@/components/ui/button'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/components/ui/context-menu'
import {
  addElement,
  duplicateAvailability,
  maxElementsPerFace,
  type Content,
  type DuplicateTarget,
  type FaceDesign,
  type TokenDesign,
} from '../../domain/token-design'

interface ElementListProps {
  design: TokenDesign
  face: FaceDesign
  widthMm: number
  heightMm: number
  onChange: (face: FaceDesign) => void
  onDuplicate: (elementId: string, target: DuplicateTarget) => void
}

const typeLabels: Record<Content['kind'], string> = {
  text: 'Texto',
  icon: 'Ícone',
  qr: 'QR',
  svg: 'SVG',
}

export function ElementList({ design, face, widthMm, heightMm, onChange, onDuplicate }: ElementListProps) {
  const atLimit = face.elements.length >= maxElementsPerFace

  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2">
      {face.elements.map((element, index) => {
        const availability = duplicateAvailability(design, element.id)
        const reasons = [availability.sameFace.reason, availability.otherFace.reason].filter(
          (reason): reason is string => reason !== null,
        )
        return (
          <ContextMenu key={element.id}>
            <ContextMenuTrigger
              render={(props) => (
                <Button
                  {...props}
                  type="button"
                  variant={element.id === face.activeElementId ? 'default' : 'outline'}
                  aria-pressed={element.id === face.activeElementId}
                  className="size-14 h-14 w-14 flex-col gap-0 rounded-lg px-1 text-[0.65rem] leading-none"
                  data-element-id={element.id}
                  onClick={(event) => {
                    props.onClick?.(event)
                    onChange({ ...face, activeElementId: element.id })
                  }}
                >
                  <span className="text-sm font-semibold">{index + 1}</span>
                  {typeLabels[element.content.kind]}
                </Button>
              )}
            />
            <ContextMenuContent>
              <ContextMenuItem
                disabled={!availability.sameFace.enabled}
                onClick={() => onDuplicate(element.id, 'same-face')}
              >
                Duplicar
              </ContextMenuItem>
              <ContextMenuItem
                disabled={!availability.otherFace.enabled}
                onClick={() => onDuplicate(element.id, 'other-face')}
              >
                Duplicar na outra face
              </ContextMenuItem>
              {reasons.map((reason) => (
                <p key={reason} data-slot="duplicate-reason" className="px-1.5 py-1 text-xs text-muted-foreground">
                  {reason}
                </p>
              ))}
            </ContextMenuContent>
          </ContextMenu>
        )
      })}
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
