import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Button } from '@/components/ui/button'
import { faceSides, type FaceDesign, type FaceSide, type TokenDesign } from '../../domain/token-design'
import { contentContours } from '../../geometry/content-shapes'
import {
  clampOffset,
  contourBounds,
  placementLocked,
  resizeByHandle,
  scaleContours,
  snapOffsetToAxes,
  translateContours,
  type ResizeHandle,
} from '../../geometry/placement'
import { insetOutline, profilePoints, type Vec2 } from '../../geometry/profiles'

interface PlacementDialogProps {
  design: TokenDesign
  open: boolean
  onCancel: () => void
  onConfirm: (design: TokenDesign) => void
}

interface LoadedElement {
  id: string
  contours: Vec2[][]
  locked: boolean
}

const faceLabels: Record<FaceSide, string> = {
  principal: 'Face principal',
  opposite: 'Face oposta',
}

const lockedMessage = 'Este elemento já passa da borda. Reduza o conteúdo ou aumente a face para poder movê-lo.'

export function PlacementDialog({ design, open, onCancel, onConfirm }: PlacementDialogProps) {
  const [draft, setDraft] = useState(design)
  const [side, setSide] = useState<FaceSide>(design.mirror ? 'principal' : design.activeFace)
  const [loaded, setLoaded] = useState<LoadedElement[]>([])
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const profileRef = useRef<Vec2[]>([])
  const dragRef = useRef<
    | { mode: 'move'; id: string; start: Vec2; origin: Vec2 }
    | { mode: 'resize'; id: string; handle: ResizeHandle; offset: Vec2; scale: Vec2 }
    | null
  >(null)

  useEffect(() => {
    if (!open) return
    setDraft(design)
    setSide(design.mirror ? 'principal' : design.activeFace)
  }, [open, design])

  const face = draft.mirror ? draft.principal : draft[side]
  const faceRef = useRef(face)
  faceRef.current = face
  const contourKey = face.elements.map((element) => `${element.id}:${element.contentPaddingMm}:${JSON.stringify(element.content)}`).join('|')

  useEffect(() => {
    if (!open) return
    let cancelled = false
    const profile = profilePoints(design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm)
    profileRef.current = profile
    const elements = faceRef.current.elements
    void (async () => {
      const next: LoadedElement[] = []
      for (const element of elements) {
        const usableWidth = Math.max(0.6, design.widthMm - element.contentPaddingMm * 2)
        const usableHeight = Math.max(0.6, design.heightMm - element.contentPaddingMm * 2)
        const contours = await contentContours(element.content, usableWidth, usableHeight)
        const overflows = placementLocked(contours, profile)
        next.push({ id: element.id, contours, locked: element.content.kind === 'text' ? false : overflows })
      }
      if (!cancelled) setLoaded(next)
    })()
    return () => {
      cancelled = true
    }
  }, [open, design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm, contourKey])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null

  const profile = profilePoints(design.shape, design.widthMm, design.heightMm, design.cornerRadiusMm)
  const outerRing = face.ring.enabled ? insetOutline(design.shape, design.widthMm, design.heightMm, face.ring.insetMm, design.cornerRadiusMm) : null
  const innerRing =
    face.ring.enabled
      ? insetOutline(design.shape, design.widthMm, design.heightMm, face.ring.insetMm + face.ring.widthMm, design.cornerRadiusMm)
      : null
  const selected = loaded.find((item) => item.id === face.activeElementId) ?? null
  const activeFaceElement = face.elements.find((element) => element.id === selected?.id) ?? null
  const activeLocked =
    selected !== null && activeFaceElement !== null && activeFaceElement.content.kind !== 'text'
      ? placementLocked(scaleContours(selected.contours, activeFaceElement.scaleX, activeFaceElement.scaleY), profile)
      : false

  function replaceFace(nextFace: FaceDesign) {
    setDraft((current) => {
      if (current.mirror) return { ...current, principal: nextFace, opposite: nextFace, activeFace: 'principal' }
      return { ...current, [side]: nextFace }
    })
  }

  function moveElement(id: string, offset: Vec2, scale?: Vec2) {
    replaceFace({
      ...face,
      activeElementId: id,
      elements: face.elements.map((element) => {
        if (element.id !== id) return element
        const isText = element.content.kind === 'text'
        return {
          ...element,
          offsetXmm: offset[0],
          offsetYmm: offset[1],
          scaleX: isText ? 1 : (scale?.[0] ?? element.scaleX),
          scaleY: isText ? 1 : (scale?.[1] ?? element.scaleY),
        }
      }),
    })
  }

  function pointFromEvent(event: ReactPointerEvent<SVGGraphicsElement>): Vec2 {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return [0, 0]
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return [point.x, point.y]
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="placement-title"
        className="grid max-h-[90dvh] w-full max-w-lg gap-4 overflow-y-auto rounded-lg border bg-background p-5 text-foreground"
      >
        <div>
          <h2 id="placement-title" className="text-lg font-semibold">
            Reposicionar
          </h2>
          <p className="text-sm text-muted-foreground">
            Arraste o elemento para mover. Ícone, código e desenho têm alças para mudar o tamanho; texto só se move (o tamanho da letra fica no painel). Perto do centro, ele encaixa e, enquanto o botão está pressionado, uma linha vermelha marca o eixo. Segure Shift numa alça de canto para manter a proporção. A peça muda ao confirmar.
          </p>
        </div>
        {draft.mirror ? (
          <p className="text-sm text-muted-foreground">A face oposta acompanha a face principal.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {faceSides.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={side === option ? 'default' : 'outline'}
                aria-pressed={side === option}
                onClick={() => setSide(option)}
              >
                {faceLabels[option]}
              </Button>
            ))}
          </div>
        )}
        <svg
          data-testid="placement-view"
          viewBox={placementViewBox(design, face, loaded)}
          className="h-80 w-full touch-none overflow-visible rounded-md border bg-muted"
        >
          <g transform="scale(1,-1)">
            <path d={contoursToPath([profile])} className="fill-none stroke-foreground" strokeWidth={0.4} />
            {outerRing && innerRing ? (
              <path d={contoursToPath([outerRing, innerRing])} fillRule="evenodd" className="pointer-events-none fill-muted-foreground/30" />
            ) : null}
            {draggingId && Math.abs(face.elements.find((element) => element.id === draggingId)?.offsetXmm ?? 1) < 1e-4 ? (
              <rect
                data-guide="x"
                x={-0.06}
                y={-design.heightMm / 2}
                width={0.12}
                height={design.heightMm}
                fill="#dc2626"
                className="pointer-events-none"
              />
            ) : null}
            {draggingId && Math.abs(face.elements.find((element) => element.id === draggingId)?.offsetYmm ?? 1) < 1e-4 ? (
              <rect
                data-guide="y"
                x={-design.widthMm / 2}
                y={-0.06}
                width={design.widthMm}
                height={0.12}
                fill="#dc2626"
                className="pointer-events-none"
              />
            ) : null}
            {face.elements.map((element) => {
              const item = loaded.find((entry) => entry.id === element.id)
              if (!item || item.contours.length === 0) return null
              const scaled = scaleContours(item.contours, element.scaleX, element.scaleY)
              const isText = element.content.kind === 'text'
              const locked = isText ? false : placementLocked(scaled, profile)
              const placed = translateContours(scaled, [element.offsetXmm, element.offsetYmm])
              const box = contourBounds(placed)
              const selectedElement = element.id === face.activeElementId
              const handles: Array<{ name: ResizeHandle; x: number; y: number }> = box
                ? [
                    { name: 'nw', x: box.minX, y: box.maxY },
                    { name: 'n', x: (box.minX + box.maxX) / 2, y: box.maxY },
                    { name: 'ne', x: box.maxX, y: box.maxY },
                    { name: 'e', x: box.maxX, y: (box.minY + box.maxY) / 2 },
                    { name: 'se', x: box.maxX, y: box.minY },
                    { name: 's', x: (box.minX + box.maxX) / 2, y: box.minY },
                    { name: 'sw', x: box.minX, y: box.minY },
                    { name: 'w', x: box.minX, y: (box.minY + box.maxY) / 2 },
                  ]
                : []
              return (
                <g key={element.id}>
                  <path
                    data-element-id={element.id}
                    data-offset-x={element.offsetXmm}
                    data-offset-y={element.offsetYmm}
                    data-scale-x={element.scaleX}
                    data-scale-y={element.scaleY}
                    d={contoursToPath(placed)}
                    className={selectedElement ? 'fill-primary stroke-primary' : 'fill-primary/70 stroke-primary'}
                    strokeWidth={selectedElement ? 0.5 : 0.2}
                    onPointerDown={(event) => {
                      if (locked) return
                      event.currentTarget.setPointerCapture(event.pointerId)
                      dragRef.current = { mode: 'move', id: element.id, start: pointFromEvent(event), origin: [element.offsetXmm, element.offsetYmm] }
                      setDraggingId(element.id)
                      moveElement(element.id, [element.offsetXmm, element.offsetYmm])
                    }}
                    onPointerMove={(event) => {
                      const drag = dragRef.current
                      if (!drag || drag.mode !== 'move' || drag.id !== element.id || locked) return
                      const point = pointFromEvent(event)
                      const requested: Vec2 = [drag.origin[0] + point[0] - drag.start[0], drag.origin[1] + point[1] - drag.start[1]]
                      const next = isText
                        ? snapOffsetToAxes(requested)
                        : clampOffset(scaled, snapOffsetToAxes(clampOffset(scaled, requested, profileRef.current)), profileRef.current)
                      moveElement(element.id, next)
                    }}
                    onPointerUp={() => {
                      if (dragRef.current?.id === element.id) dragRef.current = null
                      setDraggingId(null)
                    }}
                  />
                  {selectedElement && box ? (
                    <rect
                      x={box.minX}
                      y={box.minY}
                      width={Math.max(box.maxX - box.minX, 0.2)}
                      height={Math.max(box.maxY - box.minY, 0.2)}
                      className="pointer-events-none fill-none stroke-primary"
                      strokeWidth={0.25}
                    />
                  ) : null}
                  {selectedElement && element.content.kind !== 'text'
                    ? handles.map((handle) => (
                        <rect
                          key={handle.name}
                          data-handle={handle.name}
                          data-element-id={element.id}
                          x={handle.x - 0.8}
                          y={handle.y - 0.8}
                          width={1.6}
                          height={1.6}
                          className="fill-background stroke-primary"
                          strokeWidth={0.3}
                          onPointerDown={(event) => {
                            event.stopPropagation()
                            event.currentTarget.setPointerCapture(event.pointerId)
                            dragRef.current = {
                              mode: 'resize',
                              id: element.id,
                              handle: handle.name,
                              offset: [element.offsetXmm, element.offsetYmm],
                              scale: [element.scaleX, element.scaleY],
                            }
                            setDraggingId(element.id)
                          }}
                          onPointerMove={(event) => {
                            const drag = dragRef.current
                            if (!drag || drag.mode !== 'resize' || drag.id !== element.id || drag.handle !== handle.name) return
                            const next = resizeByHandle(
                              item.contours,
                              drag.offset,
                              drag.scale,
                              drag.handle,
                              pointFromEvent(event),
                              profileRef.current,
                              event.shiftKey,
                            )
                            moveElement(element.id, next.offset, next.scale)
                          }}
                          onPointerUp={() => {
                            if (dragRef.current?.id === element.id) dragRef.current = null
                            setDraggingId(null)
                          }}
                        />
                      ))
                    : null}
                </g>
              )
            })}
          </g>
        </svg>
        {activeLocked ? <p className="text-sm text-destructive">{lockedMessage}</p> : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!face.activeElementId}
            onClick={() => {
              if (!face.activeElementId) return
              moveElement(face.activeElementId, [0, 0])
            }}
          >
            Centralizar
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="button" onClick={() => onConfirm(draft)}>
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  )
}

function placementViewBox(design: TokenDesign, face: FaceDesign, loaded: LoadedElement[]): string {
  let minX = -design.widthMm / 2
  let minY = -design.heightMm / 2
  let maxX = design.widthMm / 2
  let maxY = design.heightMm / 2
  for (const element of face.elements) {
    const item = loaded.find((entry) => entry.id === element.id)
    if (!item) continue
    const placed = translateContours(scaleContours(item.contours, element.scaleX, element.scaleY), [
      element.offsetXmm,
      element.offsetYmm,
    ])
    const box = contourBounds(placed)
    if (!box) continue
    minX = Math.min(minX, box.minX)
    maxX = Math.max(maxX, box.maxX)
    minY = Math.min(minY, -box.maxY)
    maxY = Math.max(maxY, -box.minY)
  }
  const pad = 1
  return `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`
}

function contoursToPath(contours: Vec2[][]): string {
  return contours
    .filter((contour) => contour.length > 0)
    .map((contour) => {
      const [first, ...rest] = contour
      if (!first) return ''
      return `M ${first[0]} ${first[1]} ${rest.map((point) => `L ${point[0]} ${point[1]}`).join(' ')} Z`
    })
    .join(' ')
}
