import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface SvgControlsProps {
  fileName: string
  error: string | null
  onFile: (fileName: string, svgText: string) => void
}

export function SvgControls({ fileName, error, onFile }: SvgControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function openPicker() {
    const input = inputRef.current
    if (!input) return
    try {
      input.showPicker()
    } catch {
      input.click()
    }
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="token-svg">SVG personalizado</Label>
      <Button type="button" variant="outline" className="w-full justify-start" onClick={openPicker}>
        {fileName ? `${fileName}.svg` : 'Escolher arquivo SVG'}
      </Button>
      <input
        ref={inputRef}
        id="token-svg"
        className="sr-only"
        type="file"
        accept=".svg,image/svg+xml"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (!file) return
          void file.text().then((svgText) => onFile(file.name.replace(/\.svg$/i, ''), svgText))
        }}
      />
      <p className="text-xs text-muted-foreground">Formas preenchidas · processado neste computador</p>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
