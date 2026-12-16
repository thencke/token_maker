import { useEffect, useMemo, useRef, useState } from 'react'
import { cloneTokenDesign, designEquals } from '../domain/design-equality'
import { evaluateQr, faceQrBlockers } from '../domain/qr-preflight'
import {
  deletePreset,
  listPresets,
  savePreset,
  type ModelPreset,
} from '../domain/preset-storage'
import {
  activeElement,
  createDefaultTokenDesign,
  duplicateFaceElement,
  faceSides,
  removeElement,
  resolvedFace,
  setMirror,
  type Content,
  type DetailHeight,
  type DuplicateTarget,
  type FaceDesign,
  type FaceElement,
  type FaceSide,
  type FeatureStyle,
  type FilamentColor,
  type IconContent,
  type QrContent,
  type Ring,
  type Shape,
  type SvgContent,
  type TextContent,
  type TokenDesign,
} from '../domain/token-design'
import { commitCornerRadius, commitDesign, commitSize, commitThickness, isRingValid, maxCornerRadius } from '../domain/validate'
import { fitDesign } from '../geometry/placement'
import { buildThreemf } from '../export/bambu-3mf'
import { downloadBlob } from '../export/download'
import { exportFilename } from '../export/filenames'
import { qrPng, qrSvg } from '../export/qr-flat'
import { geometryToStl } from '../export/stl'
import { singleEmoji } from '../geometry/emoji'
import { sanitizeSvg } from '../geometry/svg-sanitize'
import { buildToken, type TokenSolids } from '../geometry/token-solids'
import { Button } from '@/components/ui/button'
import { ColorControls } from './controls/ColorControls'
import { ElementList } from './controls/ElementList'
import { FaceControls } from './controls/FaceControls'
import { PlacementDialog } from './controls/PlacementDialog'
import { FeatureControls } from './controls/FeatureControls'
import { IconControls } from './controls/IconControls'
import { MeasureControls } from './controls/MeasureControls'
import { PresetControls } from './controls/PresetControls'
import { QrControls } from './controls/QrControls'
import { RingControls } from './controls/RingControls'
import { SavePresetDialog } from './controls/SavePresetDialog'
import { ShapeControls } from './controls/ShapeControls'
import { SvgControls } from './controls/SvgControls'
import { TextControls } from './controls/TextControls'
import { UnsavedChangesDialog } from './controls/UnsavedChangesDialog'
import { TokenPreview } from './preview/TokenPreview'

type PendingAction = { type: 'new' } | { type: 'switch'; presetId: string | null }

const exportFailure = 'A exportação falhou. Tente de novo ou simplifique o desenho.'

const faceLabels: Record<FaceSide, string> = {
  principal: 'Face principal',
  opposite: 'Face oposta',
}

export function MakerScreen() {
  const [design, setDesign] = useState<TokenDesign>(() => createDefaultTokenDesign())
  const [savedSnapshot, setSavedSnapshot] = useState<TokenDesign>(() => createDefaultTokenDesign())
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const [presets, setPresets] = useState<ModelPreset[]>([])
  const [presetError, setPresetError] = useState<string | null>(null)
  const [saveOpen, setSaveOpen] = useState(false)
  const [unsavedOpen, setUnsavedOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [solids, setSolids] = useState<TokenSolids | null>(null)
  const [preparing, setPreparing] = useState(true)
  const [geometryError, setGeometryError] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [svgErrors, setSvgErrors] = useState<Record<string, string | null>>({})
  const [placementOpen, setPlacementOpen] = useState(false)
  const savedSnapshotRef = useRef(savedSnapshot)
  savedSnapshotRef.current = savedSnapshot
  const isDirty = !designEquals(design, savedSnapshot)
  const editingSide: FaceSide = design.mirror ? 'principal' : design.activeFace
  const editingFace = resolvedFace(design, editingSide)
  const selectedElement = activeElement(editingFace)
  const preflight = useMemo(
    () => evaluateQr(design, editingFace, selectedElement ?? undefined),
    [design, editingFace, selectedElement],
  )
  const issues = useMemo(() => pieceIssues(design, svgErrors), [design, svgErrors])

  useEffect(() => {
    refreshPresets()
  }, [])

  useEffect(() => {
    let cancelled = false
    setPreparing(true)
    const timer = window.setTimeout(() => {
      void fitDesign(design)
        .then((fitted) => {
          if (cancelled) return null
          if (fitted !== design) {
            const wasClean = designEquals(design, savedSnapshotRef.current)
            setDesign(fitted)
            if (wasClean) setSavedSnapshot(cloneTokenDesign(fitted))
            return null
          }
          return buildToken(fitted)
        })
        .then((next) => {
          if (cancelled || !next) return
          setSolids(next)
          setGeometryError(null)
          setPreparing(false)
        })
        .catch((error: unknown) => {
          if (cancelled) return
          setGeometryError(error instanceof Error ? error.message : exportFailure)
          setPreparing(false)
        })
    }, 80)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [design])

  const blocked = preparing || solids === null || geometryError !== null || issues.length > 0

  function refreshPresets() {
    const listed = listPresets()
    if (!listed.ok) {
      setPresetError(listed.message)
      setPresets([])
      return
    }
    setPresets(listed.value)
  }

  function applyWorkingDesign(next: TokenDesign, presetId: string | null) {
    const clone = cloneTokenDesign(next)
    setDesign(clone)
    setSavedSnapshot(cloneTokenDesign(clone))
    setActivePresetId(presetId)
    setSvgErrors({})
    setExportError(null)
    setPresetError(null)
  }

  function requestNewModel() {
    if (!isDirty && activePresetId === null && designEquals(design, createDefaultTokenDesign())) {
      applyWorkingDesign(createDefaultTokenDesign(), null)
      return
    }
    if (!isDirty) {
      applyWorkingDesign(createDefaultTokenDesign(), null)
      return
    }
    setPendingAction({ type: 'new' })
    setUnsavedOpen(true)
  }

  function requestSwitch(presetId: string | null) {
    if (presetId === activePresetId) return
    if (presetId === null && activePresetId === null) {
      requestNewModel()
      return
    }
    if (!isDirty) {
      if (presetId === null) {
        applyWorkingDesign(createDefaultTokenDesign(), null)
        return
      }
      const preset = presets.find((item) => item.id === presetId)
      if (!preset) {
        setPresetError('Modelo não encontrado na lista.')
        return
      }
      applyWorkingDesign(preset.design, preset.id)
      return
    }
    setPendingAction({ type: 'switch', presetId })
    setUnsavedOpen(true)
  }

  function proceedPendingAction() {
    const pending = pendingAction
    setPendingAction(null)
    setUnsavedOpen(false)
    setSaveOpen(false)
    if (!pending) return
    if (pending.type === 'new') {
      applyWorkingDesign(createDefaultTokenDesign(), null)
      return
    }
    if (pending.presetId === null) {
      applyWorkingDesign(createDefaultTokenDesign(), null)
      return
    }
    const preset = presets.find((item) => item.id === pending.presetId)
    if (!preset) {
      refreshPresets()
      setPresetError('Modelo não encontrado na lista.')
      return
    }
    applyWorkingDesign(preset.design, preset.id)
  }

  function handleSaveConfirm(name: string, overwrite: boolean) {
    const result = savePreset({ name, design, overwrite })
    if (!result.ok) {
      setPresetError(result.message)
      return
    }
    setPresetError(null)
    refreshPresets()
    setActivePresetId(result.value.id)
    setSavedSnapshot(cloneTokenDesign(design))
    setSaveOpen(false)
    if (pendingAction) proceedPendingAction()
  }

  function handleDeleteActive() {
    if (!activePresetId) return
    const confirmed = window.confirm('Remover este modelo salvo da lista? A peça em edição permanece.')
    if (!confirmed) return
    const result = deletePreset(activePresetId)
    if (!result.ok) {
      setPresetError(result.message)
      return
    }
    setActivePresetId(null)
    setSavedSnapshot(cloneTokenDesign(design))
    refreshPresets()
  }

  function update(next: TokenDesign) {
    setExportError(null)
    setDesign((current) => commitDesign(current, next))
  }

  function duplicate(elementId: string, target: DuplicateTarget) {
    update(duplicateFaceElement(design, elementId, target))
  }

  function updateFace(nextFace: FaceDesign) {
    const side = design.mirror ? 'principal' : design.activeFace
    if (design.mirror) {
      update({ ...design, principal: nextFace, opposite: nextFace, activeFace: 'principal' })
      return
    }
    update({ ...design, [side]: nextFace })
  }

  function editActiveElement(patch: Partial<FaceElement>) {
    if (!selectedElement) return
    updateFace({
      ...editingFace,
      elements: editingFace.elements.map((element) => (element.id === selectedElement.id ? { ...element, ...patch } : element)),
    })
  }

  function updateRing(ring: Ring) {
    const side = design.mirror ? 'principal' : design.activeFace
    const nextFace: FaceDesign = { ...resolvedFace(design, side), ring }
    const next = design.mirror
      ? { ...design, principal: nextFace, opposite: nextFace, activeFace: 'principal' as const }
      : { ...design, [side]: nextFace }
    if (!isRingValid(next)) return
    update(next)
  }

  async function exportStl() {
    if (!solids || blocked) return
    try {
      downloadBlob(geometryToStl(solids.union), exportFilename(design, 'stl'))
    } catch {
      setExportError(exportFailure)
    }
  }

  async function export3mf() {
    if (!solids || blocked) return
    try {
      downloadBlob(buildThreemf(design, solids.base, solids.detail), exportFilename(design, '3mf'))
    } catch {
      setExportError(exportFailure)
    }
  }

  async function exportFlat(side: FaceSide, element: FaceElement, index: number, kind: 'svg' | 'png') {
    if (blocked || element.content.kind !== 'qr') return
    try {
      if (kind === 'svg') {
        const svg = await qrSvg(design, element)
        if (!svg) return
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), exportFilename(design, 'svg', side, index))
      } else {
        const png = await qrPng(design, element)
        if (!png) return
        downloadBlob(png, exportFilename(design, 'png', side, index))
      }
    } catch {
      setExportError(exportFailure)
    }
  }

  const selectedIndex = selectedElement ? editingFace.elements.findIndex((element) => element.id === selectedElement.id) + 1 : 0
  const emojiError =
    selectedElement?.content.kind === 'icon'
      ? (issues.find((issue) => issue.startsWith(`${faceLabels[editingSide]}, elemento ${selectedIndex}:`)) ?? null)
      : null
  const svgError = selectedElement?.content.kind === 'svg' ? (svgErrors[selectedElement.id] ?? null) : null

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0 border-b px-4 py-3">
        <p className="font-semibold">Criador de fichas</p>
        <p className="text-sm text-muted-foreground">Peças para jogos de tabuleiro, neste computador.</p>
        <PresetControls
          presets={presets}
          activePresetId={activePresetId}
          isDirty={isDirty}
          error={presetError}
          onRequestSave={() => {
            setPresetError(null)
            setSaveOpen(true)
          }}
          onRequestNew={requestNewModel}
          onSelectPreset={(presetId) => requestSwitch(presetId)}
          onSelectNew={() => requestSwitch(null)}
          onDeleteActive={handleDeleteActive}
        />
      </header>
      <UnsavedChangesDialog
        open={unsavedOpen}
        title="Salvar alterações?"
        description="Há alterações não salvas no modelo atual. Deseja salvá-las antes de continuar?"
        onCancel={() => {
          setUnsavedOpen(false)
          setPendingAction(null)
        }}
        onDiscard={proceedPendingAction}
        onSave={() => {
          setUnsavedOpen(false)
          setSaveOpen(true)
        }}
      />
      <SavePresetDialog
        open={saveOpen}
        presets={presets}
        initialName={presets.find((preset) => preset.id === activePresetId)?.displayName ?? ''}
        onCancel={() => {
          setSaveOpen(false)
          if (pendingAction) {
            setUnsavedOpen(true)
          }
        }}
        onConfirm={handleSaveConfirm}
      />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside aria-label="Parâmetros" className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto border-b p-5 lg:w-[38rem] lg:flex-none lg:border-r lg:border-b-0">
          <div>
            <h1 className="text-2xl font-bold">Crie fichas, moedas e tokens</h1>
            <p className="mt-2 text-sm text-muted-foreground">Escolha o formato, o conteúdo, o acabamento e as cores, e baixe o modelo.</p>
          </div>
          <ShapeControls
            shape={design.shape}
            cornerRadiusMm={design.cornerRadiusMm}
            maxCornerRadiusMm={maxCornerRadius(design.widthMm, design.heightMm, design.shape)}
            onChange={(shape: Shape) => update({ ...design, shape })}
            onCornerRadius={(cornerRadiusMm) =>
              update({
                ...design,
                cornerRadiusMm: commitCornerRadius(
                  design.cornerRadiusMm,
                  cornerRadiusMm,
                  design.widthMm,
                  design.heightMm,
                  design.shape,
                ),
              })
            }
          />
          <MeasureControls
            widthMm={design.widthMm}
            heightMm={design.heightMm}
            thicknessMm={design.thicknessMm}
            onWidth={(widthMm) => update({ ...design, widthMm: commitSize(design.widthMm, widthMm) })}
            onHeight={(heightMm) => update({ ...design, heightMm: commitSize(design.heightMm, heightMm) })}
            onThickness={(thicknessMm) => update({ ...design, thicknessMm: commitThickness(design.thicknessMm, thicknessMm) })}
          />
          <FaceControls
            mirror={design.mirror}
            activeFace={design.activeFace}
            onMirror={(mirror) => update(setMirror(design, mirror))}
            onActiveFace={(activeFace) => update({ ...design, activeFace })}
          >
          <section className="grid gap-3 border-t pt-3">
            <h2 className="text-sm font-medium">Elementos</h2>
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <ElementList
                design={design}
                face={editingFace}
                widthMm={design.widthMm}
                heightMm={design.heightMm}
                onChange={updateFace}
                onDuplicate={duplicate}
              />
              <div className="grid min-w-0 flex-1 content-start gap-3 rounded-lg border p-3">
                {selectedElement ? (
                  <>
                    <div className="grid gap-2">
                      <p className="text-sm font-medium">Tipo</p>
                      <ContentMode content={selectedElement.content} onChange={(content) => editActiveElement({ content })} />
                    </div>
                    {selectedElement.content.kind === 'text' ? (
                      <TextControls
                        content={selectedElement.content}
                        faceLabel={faceLabels[editingSide]}
                        elementNumber={editingFace.elements.findIndex((element) => element.id === selectedElement.id) + 1}
                        boxWidth={Math.max(0.6, design.widthMm - selectedElement.contentPaddingMm * 2)}
                        boxHeight={Math.max(0.6, design.heightMm - selectedElement.contentPaddingMm * 2)}
                        scaleX={selectedElement.scaleX}
                        scaleY={selectedElement.scaleY}
                        onChange={(content: TextContent) => editActiveElement({ content })}
                      />
                    ) : null}
                    {selectedElement.content.kind === 'icon' ? (
                      <IconControls
                        content={selectedElement.content}
                        error={emojiError}
                        onChange={(content: IconContent) => editActiveElement({ content })}
                      />
                    ) : null}
                    {selectedElement.content.kind === 'qr' ? (
                      <QrControls
                        content={selectedElement.content}
                        preflight={preflight}
                        onChange={(content: QrContent) => editActiveElement({ content })}
                        onApplyWidth={(widthMm) => update({ ...design, widthMm: commitSize(design.widthMm, widthMm) })}
                        onApplyHeight={(heightMm) => update({ ...design, heightMm: commitSize(design.heightMm, heightMm) })}
                      />
                    ) : null}
                    {selectedElement.content.kind === 'svg' ? (
                      <SvgControls
                        fileName={selectedElement.content.fileName}
                        error={svgError}
                        onFile={(fileName, svgText) => {
                          const elementId = selectedElement.id
                          try {
                            setSvgErrors((current) => ({ ...current, [elementId]: null }))
                            editActiveElement({ content: { kind: 'svg', fileName, svgText: sanitizeSvg(svgText) } })
                          } catch (error) {
                            setSvgErrors((current) => ({
                              ...current,
                              [elementId]: error instanceof Error ? error.message : 'This SVG could not be used.',
                            }))
                            editActiveElement({ content: { kind: 'svg', fileName, svgText: '' } })
                          }
                        }}
                      />
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-destructive text-destructive hover:bg-destructive/10"
                      onClick={() => updateFace(removeElement(editingFace, selectedElement.id))}
                    >
                      - Remover elemento
                    </Button>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Esta face ainda não tem elementos.</p>
                )}
              </div>
            </div>
            {editingFace.elements.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="w-full border-primary text-primary hover:bg-primary/10"
                onClick={() => setPlacementOpen(true)}
              >
                Reposicionar elementos
              </Button>
            ) : null}
          </div>
          </section>
          </FaceControls>
          <RingControls ring={editingFace.ring} onChange={updateRing} />
          <FeatureControls
            featureStyle={editingFace.featureStyle}
            detailHeightMm={editingFace.detailHeightMm}
            onStyle={(featureStyle: FeatureStyle) => updateFace({ ...editingFace, featureStyle })}
            onHeight={(detailHeightMm: DetailHeight) => updateFace({ ...editingFace, detailHeightMm })}
          />
          <ColorControls
            baseColor={design.baseColor}
            detailColor={design.detailColor}
            onBase={(baseColor: FilamentColor) => update({ ...design, baseColor })}
            onDetail={(detailColor: FilamentColor) => update({ ...design, detailColor })}
          />
          <p className="pb-4 text-xs text-muted-foreground">
            Noto Sans e Noto Emoji (Google, OFL). Lobster (Impallari, OFL). Luckiest Guy (Astigmatic, Apache 2.0). Margarine e Uncial Antiqua (Astigmatic, OFL).
          </p>
        </aside>
        <div className="flex h-[42dvh] shrink-0 flex-col lg:h-auto lg:min-h-0 lg:flex-1">
          <TokenPreview
            design={design}
            viewFace={design.mirror ? 'principal' : design.activeFace}
            base={solids?.base ?? null}
            detail={solids?.detail ?? null}
            preparing={preparing}
          />
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
            <div>
              <p className="font-semibold">Pronto para fatiar</p>
              <p className="text-sm text-muted-foreground">A geometria é gerada neste navegador.</p>
              {exportError || geometryError || issues.length > 0 ? (
                <div role="alert" className="text-sm text-destructive">
                  {exportError ? <p>{exportError}</p> : null}
                  {geometryError ? <p>{geometryError}</p> : null}
                  {issues.map((issue) => (
                    <p key={issue}>{issue}</p>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {faceSides.flatMap((side) => {
                const face = resolvedFace(design, side)
                return face.elements.map((element, index) => {
                  if (element.content.kind !== 'qr') return null
                  const number = index + 1
                  return (
                    <span key={`${side}-${element.id}`} className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" disabled={blocked} onClick={() => void exportFlat(side, element, number, 'svg')}>
                        SVG da {faceLabels[side].toLowerCase()}, elemento {number}
                      </Button>
                      <Button type="button" variant="outline" disabled={blocked} onClick={() => void exportFlat(side, element, number, 'png')}>
                        PNG da {faceLabels[side].toLowerCase()}, elemento {number}
                      </Button>
                    </span>
                  )
                })
              })}
              <Button type="button" variant="outline" disabled={blocked} onClick={() => void exportStl()}>
                STL
              </Button>
              <Button type="button" disabled={blocked} onClick={() => void export3mf()}>
                3MF
              </Button>
            </div>
          </footer>
        </div>
      </div>
      <PlacementDialog
        design={design}
        open={placementOpen}
        onCancel={() => setPlacementOpen(false)}
        onConfirm={(next) => {
          setPlacementOpen(false)
          update(next)
        }}
      />
    </main>
  )
}

function pieceIssues(design: TokenDesign, svgErrors: Record<string, string | null>): string[] {
  return faceSides.flatMap((side) => {
    const face = resolvedFace(design, side)
    const label = faceLabels[side]
    const issues = faceQrBlockers(design, side)
    face.elements.forEach((element, index) => {
      const prefix = `${label}, elemento ${index + 1}`
      if (element.content.kind === 'icon' && element.content.emoji.trim() && !singleEmoji(element.content.emoji)) {
        issues.push(`${prefix}: Enter one emoji.`)
      }
      if (element.content.kind === 'svg' && svgErrors[element.id]) issues.push(`${prefix}: ${svgErrors[element.id]}`)
    })
    return issues
  })
}

function ContentMode({ content, onChange }: { content: Content; onChange: (content: Content) => void }) {
  const modes = [
    ['text', 'Texto'],
    ['icon', 'Ícone'],
    ['qr', 'QR'],
    ['svg', 'SVG'],
  ] as const
  return (
    <div className="grid grid-cols-4 gap-2">
      {modes.map(([kind, label]) => (
        <Button
          key={kind}
          type="button"
          aria-pressed={content.kind === kind}
          variant={content.kind === kind ? 'default' : 'outline'}
          size="sm"
          onClick={() => onChange(contentFor(kind))}
        >
          <ContentTypeIcon kind={kind} />
          {label}
        </Button>
      ))}
    </div>
  )
}

function ContentTypeIcon({ kind }: { kind: Content['kind'] }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <ContentTypeGlyph kind={kind} />
    </svg>
  )
}

function ContentTypeGlyph({ kind }: { kind: Content['kind'] }) {
  switch (kind) {
    case 'text':
      return <path d="M2.4 3.2h11.2v1.7H9V13H7V4.9H2.4z" fill="currentColor" />
    case 'icon':
      return <path d="M8 1.4 9.7 6h4.8L10.7 8.8l1.6 4.8L8 10.8 3.7 13.6l1.6-4.8L1.5 6h4.8z" fill="currentColor" />
    case 'qr':
      return (
        <path
          d="M2 2h4.2v4.2H2zm10 0H16v4.2h-4zm-10 10H6.2V16H2zM10.2 10.2H12v1.8h-1.8zm2.2 0H16v1.8h-3.6zM10.2 12.4H12V16h-1.8zm2.2 2.2H16V16h-3.6z"
          fill="currentColor"
        />
      )
    case 'svg':
      return (
        <path
          d="M2.2 11.6c2.4-6.2 4.4-6.4 6.4-2.4 1.5 3 3.1 3.4 5.2-4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )
    default: {
      const unreachable: never = kind
      return unreachable
    }
  }
}

function contentFor(kind: Content['kind']): Content {
  switch (kind) {
    case 'text':
      return { kind: 'text', label: '+10', font: 'sans' }
    case 'icon':
      return { kind: 'icon', icon: 'star', emoji: '' }
    case 'qr':
      return { kind: 'qr', payload: { type: 'link', url: 'https://example.com' }, caption: '', quietZoneModules: 4 }
    case 'svg':
      return { kind: 'svg', fileName: '', svgText: '' } satisfies SvgContent
    default: {
      const unreachable: never = kind
      return unreachable
    }
  }
}
