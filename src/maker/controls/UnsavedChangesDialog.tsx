import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface UnsavedChangesDialogProps {
  open: boolean
  title: string
  description: string
  onSave: () => void
  onDiscard: () => void
  onCancel: () => void
}

export function UnsavedChangesDialog({
  open,
  title,
  description,
  onSave,
  onDiscard,
  onCancel,
}: UnsavedChangesDialogProps) {
  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unsaved-changes-title"
        className="grid w-full max-w-md gap-4 rounded-xl border bg-background p-4 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="grid gap-1">
          <h2 id="unsaved-changes-title" className="text-lg font-semibold">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="button" variant="outline" onClick={onDiscard}>
            Descartar
          </Button>
          <Button type="button" onClick={onSave}>
            Salvar
          </Button>
        </div>
      </div>
    </div>
  )
}
