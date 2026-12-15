import { useEffect, useMemo, useState } from 'react'
import { evaluateQr, faceQrBlockers } from '../domain/qr-preflight'
import {
  faceSides,
  initialTokenDesign,
  resolvedFace,
  setMirror,
  type Content,
  type DetailHeight,
  type FaceDesign,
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
import { FaceControls } from './controls/FaceControls'
import { FeatureControls } from './controls/FeatureControls'
import { IconControls } from './controls/IconControls'
import { MeasureControls } from './controls/MeasureControls'
import { QrControls } from './controls/QrControls'
import { RingControls } from './controls/RingControls'
import { ShapeControls } from './controls/ShapeControls'
import { SvgControls } from './controls/SvgControls'
import { TextControls } from './controls/TextControls'
import { TokenPreview } from './preview/TokenPreview'

const exportFailure = 'A exportação falhou. Tente de novo ou simplifique o desenho.'

const faceLabels: Record<FaceSide, string> = {
  principal: 'Face principal',
  opposite: 'Face oposta',
}

export function MakerScreen() {
  const [design, setDesign] = useState<TokenDesign>(initialTokenDesign)
  const [solids, setSolids] = useState<TokenSolids | null>(null)
  const [preparing, setPreparing] = useState(true)
  const [geometryError, setGeometryError] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [svgErrors, setSvgErrors] = useState<Record<FaceSide, string | null>>({ principal: null, opposite: null })
  const editingSide: FaceSide = design.mirror ? 'principal' : design.activeFace
  const editingFace = resolvedFace(design, editingSide)
  const preflight = useMemo(() => evaluateQr(design, editingFace), [design, editingFace])
  const issues = useMemo(() => pieceIssues(design, svgErrors), [design, svgErrors])

  useEffect(() => {
    let cancelled = false
    setPreparing(true)
    const timer = window.setTimeout(() => {
      void buildToken(design)
        .then((next) => {
          if (cancelled) return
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

  function update(next: TokenDesign) {
    setExportError(null)
    setDesign((current) => commitDesign(current, next))
  }

  function editFace(patch: Partial<FaceDesign>) {
    const side = design.mirror ? 'principal' : design.activeFace
    const nextFace: FaceDesign = { ...design[side], ...patch }
    if (design.mirror) {
      update({ ...design, principal: nextFace, opposite: nextFace, activeFace: 'principal' })
      return
    }
    update({ ...design, [side]: nextFace })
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

  async function exportFlat(side: FaceSide, kind: 'svg' | 'png') {
    const face = resolvedFace(design, side)
    if (blocked || face.content.kind !== 'qr') return
    try {
      if (kind === 'svg') {
        const svg = await qrSvg(design, face)
        if (!svg) return
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), exportFilename(design, 'svg', side))
      } else {
        const png = await qrPng(design, face)
        if (!png) return
        downloadBlob(png, exportFilename(design, 'png', side))
      }
    } catch {
      setExportError(exportFailure)
    }
  }

  const emojiError = issues.find((issue) => issue.startsWith(`${faceLabels[editingSide]}:`) && editingFace.content.kind === 'icon') ?? null
  const svgError = editingFace.content.kind === 'svg' ? svgErrors[editingSide] : null

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0 border-b px-4 py-3">
        <p className="font-semibold">Criador de fichas</p>
        <p className="text-sm text-muted-foreground">Peças para jogos de tabuleiro, neste computador.</p>
      </header>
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
          <FaceControls
            mirror={design.mirror}
            activeFace={design.activeFace}
            onMirror={(mirror) => update(setMirror(design, mirror))}
            onActiveFace={(activeFace) => update({ ...design, activeFace })}
          />
          <ContentMode content={editingFace.content} onChange={(content) => editFace({ content })} />
          {editingFace.content.kind === 'text' ? (
            <TextControls content={editingFace.content} onChange={(content: TextContent) => editFace({ content })} />
          ) : null}
          {editingFace.content.kind === 'icon' ? (
            <IconControls
              content={editingFace.content}
              error={emojiError}
              onChange={(content: IconContent) => editFace({ content })}
            />
          ) : null}
          {editingFace.content.kind === 'qr' ? (
            <QrControls
              content={editingFace.content}
              preflight={preflight}
              onChange={(content: QrContent) => editFace({ content })}
              onApplyWidth={(widthMm) => update({ ...design, widthMm: commitSize(design.widthMm, widthMm) })}
              onApplyHeight={(heightMm) => update({ ...design, heightMm: commitSize(design.heightMm, heightMm) })}
            />
          ) : null}
          {editingFace.content.kind === 'svg' ? (
            <SvgControls
              fileName={editingFace.content.fileName}
              error={svgError}
              onFile={(fileName, svgText) => {
                try {
                  setSvgErrors((current) => ({ ...current, [editingSide]: null }))
                  editFace({ content: { kind: 'svg', fileName, svgText: sanitizeSvg(svgText) } })
                } catch (error) {
                  setSvgErrors((current) => ({
                    ...current,
                    [editingSide]: error instanceof Error ? error.message : 'This SVG could not be used.',
                  }))
                  editFace({ content: { kind: 'svg', fileName, svgText: '' } })
                }
              }}
            />
          ) : null}
          <MeasureControls
            widthMm={design.widthMm}
            heightMm={design.heightMm}
            thicknessMm={design.thicknessMm}
            onWidth={(widthMm) => update({ ...design, widthMm: commitSize(design.widthMm, widthMm) })}
            onHeight={(heightMm) => update({ ...design, heightMm: commitSize(design.heightMm, heightMm) })}
            onThickness={(thicknessMm) => update({ ...design, thicknessMm: commitThickness(design.thicknessMm, thicknessMm) })}
          />
          <RingControls ring={editingFace.ring} onChange={updateRing} />
          <FeatureControls
            featureStyle={editingFace.featureStyle}
            detailHeightMm={editingFace.detailHeightMm}
            onStyle={(featureStyle: FeatureStyle) => editFace({ featureStyle })}
            onHeight={(detailHeightMm: DetailHeight) => editFace({ detailHeightMm })}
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
          <TokenPreview design={design} base={solids?.base ?? null} detail={solids?.detail ?? null} preparing={preparing} />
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
              {faceSides.map((side) => {
                const face = resolvedFace(design, side)
                if (face.content.kind !== 'qr') return null
                return (
                  <span key={side} className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" disabled={blocked} onClick={() => void exportFlat(side, 'svg')}>
                      SVG da {faceLabels[side].toLowerCase()}
                    </Button>
                    <Button type="button" variant="outline" disabled={blocked} onClick={() => void exportFlat(side, 'png')}>
                      PNG da {faceLabels[side].toLowerCase()}
                    </Button>
                  </span>
                )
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
    </main>
  )
}

function pieceIssues(design: TokenDesign, svgErrors: Record<FaceSide, string | null>): string[] {
  return faceSides.flatMap((side) => {
    const face = resolvedFace(design, side)
    const label = faceLabels[side]
    const issues = faceQrBlockers(design, side)
    if (face.content.kind === 'icon' && face.content.emoji.trim() && !singleEmoji(face.content.emoji)) {
      issues.push(`${label}: Enter one emoji.`)
    }
    if (face.content.kind === 'svg' && svgErrors[side]) issues.push(`${label}: ${svgErrors[side]}`)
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
          {label}
        </Button>
      ))}
    </div>
  )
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
