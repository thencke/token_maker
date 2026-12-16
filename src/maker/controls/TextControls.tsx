import { useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  clampTextFontSizeMm,
  maxTextFontSizeMm,
  minTextFontSizeMm,
  textFonts,
  type RemoteFont,
  type TextContent,
  type TextFont,
} from '../../domain/token-design'
import { contentContours, dotSampleCircles } from '../../geometry/content-shapes'
import {
  defaultGoogleStyle,
  loadGoogleCatalog,
  loadGoogleFont,
  searchFamilies,
  type GoogleFamily,
} from '../../geometry/google-fonts'
import { measurePrint, printWarning } from '../../geometry/print-metrics'

const textFontLabels: Record<TextFont, string> = {
  sans: 'Sans suave',
  dots: 'Matriz de pontos',
  lobster: 'Lobster',
  'luckiest-guy': 'Luckiest Guy',
  margarine: 'Margarine',
  'uncial-antiqua': 'Uncial Antiqua',
  'heavy-sans': 'Sans pesada',
  condensed: 'Condensada',
  monospace: 'Monoespaçada',
  slab: 'Serifada',
  gothic: 'Gótica',
  stencil: 'Estêncil',
  block: 'Bloco',
  futuristic: 'Futurista',
}

const sampleFamily: Record<Exclude<TextFont, 'dots'>, string> = {
  sans: 'Token Sans',
  lobster: 'Token Lobster',
  'luckiest-guy': 'Token Luckiest Guy',
  margarine: 'Token Margarine',
  'uncial-antiqua': 'Token Uncial Antiqua',
  'heavy-sans': 'Token Heavy Sans',
  condensed: 'Token Condensed',
  monospace: 'Token Monospace',
  slab: 'Token Slab',
  gothic: 'Token Gothic',
  stencil: 'Token Stencil',
  block: 'Token Block',
  futuristic: 'Token Futuristic',
}

interface TextControlsProps {
  content: TextContent
  faceLabel: string
  elementNumber: number
  onChange: (content: TextContent) => void
}

export function TextControls({ content, faceLabel, elementNumber, onChange }: TextControlsProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GoogleFamily[]>([])
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const catalog = useRef<GoogleFamily[] | null>(null)
  const searchTicket = useRef(0)

  useEffect(() => {
    if (!content.remoteFont) {
      setWarning(null)
      return
    }
    let cancel = false
    void contentContours(content, 1, 1)
      .then((contours) => {
        if (cancel) return
        const metrics = measurePrint(contours)
        setWarning(printWarning(faceLabel, elementNumber, metrics))
      })
      .catch(() => {
        if (!cancel) setWarning(null)
      })
    return () => {
      cancel = true
    }
  }, [content, faceLabel, elementNumber])

  useEffect(() => {
    for (const family of results) ensureFamilyStylesheet(family.family)
  }, [results])

  async function updateQuery(value: string) {
    setQuery(value)
    const ticket = searchTicket.current + 1
    searchTicket.current = ticket
    if (value.trim().length < 2) {
      setResults([])
      return
    }
    try {
      catalog.current ??= await loadGoogleCatalog()
      if (ticket !== searchTicket.current) return
      setResults(searchFamilies(catalog.current, value))
      setError(null)
    } catch {
      if (ticket !== searchTicket.current) return
      setResults([])
      setError('A fonte não pôde ser obtida.')
    }
  }

  async function applyRemote(family: GoogleFamily, style: RemoteFont['style'], weight: number) {
    const remote: RemoteFont = { id: family.id, family: family.family, style, weight }
    try {
      await loadGoogleFont(remote)
      onChange({ ...content, remoteFont: remote })
      setError(null)
    } catch {
      setError('A fonte não pôde ser obtida.')
    }
  }

  const activeFamily = content.remoteFont
    ? (catalog.current?.find((family) => family.id === content.remoteFont?.id) ?? {
        id: content.remoteFont.id,
        family: content.remoteFont.family,
        styles: [content.remoteFont.style],
        weights: [content.remoteFont.weight],
      })
    : null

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
          value={content.remoteFont ? null : content.font}
          itemToStringLabel={(font) => textFontLabels[textFontFrom(String(font))]}
          onValueChange={(value) => {
            const next = { ...content, font: textFontFrom(value) }
            delete next.remoteFont
            onChange(next)
          }}
        >
          <SelectTrigger id="token-font" className="w-full">
            <SelectValue placeholder={content.remoteFont?.family ?? 'Fonte'} />
          </SelectTrigger>
          <SelectContent>
            {textFonts.map((font) => (
              <SelectItem key={font} value={font}>
                <span className="flex w-full items-center justify-between gap-3">
                  <span>{textFontLabels[font]}</span>
                  <FontSample font={font} />
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Label htmlFor="token-font-size">Tamanho da fonte (mm)</Label>
        <input
          id="token-font-size"
          type="number"
          min={minTextFontSizeMm}
          max={maxTextFontSizeMm}
          step={0.1}
          value={content.fontSizeMm}
          onChange={(event) =>
            onChange({ ...content, fontSizeMm: clampTextFontSizeMm(Number(event.target.value)) })
          }
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="google-font-query">Google Fonts</Label>
        <input
          id="google-font-query"
          value={query}
          onChange={(event) => void updateQuery(event.target.value)}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          placeholder="Buscar família"
        />
        <p className="text-xs text-muted-foreground">A busca usa o catálogo do Google Fonts</p>
        <ul id="google-font-results" role="listbox" className="grid max-h-40 gap-1 overflow-y-auto">
          {results.map((family) => (
            <li key={family.id}>
              <button
                type="button"
                role="option"
                data-family-id={family.id}
                className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-sm hover:bg-muted"
                onClick={() => {
                  const choice = defaultGoogleStyle(family)
                  void applyRemote(family, choice.style, choice.weight)
                }}
              >
                <span>{family.family}</span>
                <span data-font-sample style={{ fontFamily: `"${family.family}", sans-serif` }}>
                  Aa1
                </span>
              </button>
            </li>
          ))}
        </ul>
        {activeFamily ? (
          <Select
            value={`${content.remoteFont?.style}-${content.remoteFont?.weight}`}
            onValueChange={(value) => {
              const parsed = styleFrom(value)
              if (!parsed || !content.remoteFont) return
              void applyRemote(activeFamily, parsed.style, parsed.weight)
            }}
          >
            <SelectTrigger id="google-font-style" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {styleOptions(activeFamily).map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        {error ? (
          <p data-font-error className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
        {warning ? (
          <p data-print-warning className="text-xs text-muted-foreground">
            {warning}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function FontSample({ font }: { font: TextFont }) {
  if (font === 'dots') return <DotsSample />
  return (
    <span data-font-sample style={{ fontFamily: `"${sampleFamily[font]}", sans-serif` }}>
      Aa1
    </span>
  )
}

function DotsSample() {
  const [circles, setCircles] = useState<Array<[number, number, number]> | null>(null)
  useEffect(() => {
    void dotSampleCircles().then(setCircles)
  }, [])
  if (!circles || circles.length === 0) return <span data-font-sample>Aa1</span>
  const xs = circles.map((circle) => circle[0])
  const ys = circles.map((circle) => circle[1])
  const minX = Math.min(...xs) - 2
  const minY = Math.min(...ys) - 2
  const width = Math.max(...xs) - minX + 2
  const height = Math.max(...ys) - minY + 2
  return (
    <svg data-font-sample viewBox={`${minX} ${minY} ${width} ${height}`} width="42" height="14" aria-hidden="true">
      {circles.map((circle) => (
        <circle key={`${circle[0]}-${circle[1]}`} cx={circle[0]} cy={-circle[1]} r={Math.max(circle[2], 0.4)} />
      ))}
    </svg>
  )
}

function styleOptions(family: GoogleFamily): Array<{ value: string; label: string }> {
  const options: Array<{ value: string; label: string }> = []
  for (const style of family.styles) {
    for (const weight of family.weights) options.push({ value: `${style}-${weight}`, label: styleLabel(style, weight) })
  }
  return options
}

function styleLabel(style: 'normal' | 'italic', weight: number): string {
  if (style === 'normal' && weight === 400) return 'Regular'
  if (style === 'normal' && weight === 700) return 'Bold'
  if (style === 'italic' && weight === 400) return 'Regular itálico'
  if (style === 'italic') return `${weight} itálico`
  return String(weight)
}

function styleFrom(value: string | null): { style: 'normal' | 'italic'; weight: number } | null {
  if (!value) return null
  const [style, weightText] = value.split('-')
  const weight = Number(weightText)
  if ((style !== 'normal' && style !== 'italic') || !Number.isInteger(weight)) return null
  return { style, weight }
}

function textFontFrom(value: string | null): TextFont {
  switch (value) {
    case 'sans':
    case 'dots':
    case 'lobster':
    case 'luckiest-guy':
    case 'margarine':
    case 'uncial-antiqua':
    case 'heavy-sans':
    case 'condensed':
    case 'monospace':
    case 'slab':
    case 'gothic':
    case 'stencil':
    case 'block':
    case 'futuristic':
      return value
    default:
      return 'sans'
  }
}

const styledFamilies = new Set<string>()

function ensureFamilyStylesheet(family: string) {
  if (typeof document === 'undefined' || styledFamilies.has(family)) return
  styledFamilies.add(family)
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`
  document.head.append(link)
}
