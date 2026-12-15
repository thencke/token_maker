import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { FaceSide } from '../../domain/token-design'

interface FaceControlsProps {
  mirror: boolean
  activeFace: FaceSide
  onMirror: (mirror: boolean) => void
  onActiveFace: (face: FaceSide) => void
  children?: ReactNode
}

const faceLabels: Record<FaceSide, string> = {
  principal: 'Face principal',
  opposite: 'Face oposta',
}

export function FaceControls({ mirror, activeFace, onMirror, onActiveFace, children }: FaceControlsProps) {
  return (
    <fieldset className="grid gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">Faces</legend>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="mirror-faces">Espelhar faces</Label>
        <Switch id="mirror-faces" checked={mirror} onCheckedChange={onMirror} />
      </div>
      {mirror ? (
        <p className="text-xs text-muted-foreground">A face oposta repete a face principal.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {(['principal', 'opposite'] as const).map((side) => (
            <Button
              key={side}
              type="button"
              size="sm"
              variant={activeFace === side ? 'default' : 'outline'}
              aria-pressed={activeFace === side}
              onClick={() => onActiveFace(side)}
            >
              {faceLabels[side]}
            </Button>
          ))}
        </div>
      )}
      {children}
    </fieldset>
  )
}
