import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import type { QrContact, QrContent, QrPreflight, QrWifi } from '../../domain/token-design'
import { sanitizeText } from '../../domain/validate'

interface QrControlsProps {
  content: QrContent
  preflight: QrPreflight
  onChange: (content: QrContent) => void
  onApplyWidth: (widthMm: number) => void
  onApplyHeight: (heightMm: number) => void
}

export function QrControls({ content, preflight, onChange, onApplyWidth, onApplyHeight }: QrControlsProps) {
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-3 gap-2">
        {(['link', 'wifi', 'contact'] as const).map((type) => (
          <Button
            key={type}
            type="button"
            size="sm"
            variant={content.payload.type === type ? 'default' : 'outline'}
            aria-pressed={content.payload.type === type}
            onClick={() => onChange({ ...content, payload: defaultPayload(type) })}
          >
            {type === 'link' ? 'Link' : type === 'wifi' ? 'Wi-Fi' : 'Contato'}
          </Button>
        ))}
      </div>
      {content.payload.type === 'link' ? (
        <Field label="Endereço" value={content.payload.url} onChange={(url) => onChange({ ...content, payload: { type: 'link', url } })} />
      ) : null}
      {content.payload.type === 'wifi' ? <WifiFields payload={content.payload} onChange={(payload) => onChange({ ...content, payload })} /> : null}
      {content.payload.type === 'contact' ? <ContactFields payload={content.payload} onChange={(payload) => onChange({ ...content, payload })} /> : null}
      <Field label="Legenda (opcional)" value={content.caption} maxLength={12} onChange={(caption) => onChange({ ...content, caption: sanitizeText(caption, 12) })} />
      <div className="grid gap-2">
        <Label>Margem</Label>
        <Select
          value={String(content.quietZoneModules)}
          onValueChange={(value) => onChange({ ...content, quietZoneModules: value === '2' ? 2 : 4 })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="4">Padrão · 4 módulos</SelectItem>
            <SelectItem value="2">Compacta · 2 módulos</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">A margem compacta reduz a borda visível e precisa ser testada.</p>
      </div>
      <div
        role="status"
        className={
          preflight.status === 'blocked'
            ? 'rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm'
            : preflight.status === 'caution'
              ? 'rounded-lg border p-3 text-sm'
              : 'rounded-lg border p-3 text-sm'
        }
      >
        <p>{preflight.status === 'blocked' ? 'A verificação impede a exportação.' : preflight.status === 'caution' ? 'A verificação pede um teste na câmera.' : 'Código pronto para exportar.'}</p>
        {preflight.blockers.map((message) => (
          <p key={message}>{message}</p>
        ))}
        {preflight.cautions.map((message) => (
          <p key={message}>{message}</p>
        ))}
        {preflight.minimumWidthMm ? (
          <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => onApplyWidth(preflight.minimumWidthMm ?? 18)}>
            Aplicar largura {preflight.minimumWidthMm} mm
          </Button>
        ) : null}
        {preflight.minimumHeightMm ? (
          <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => onApplyHeight(preflight.minimumHeightMm ?? 18)}>
            Aplicar altura {preflight.minimumHeightMm} mm
          </Button>
        ) : null}
      </div>
    </div>
  )
}

function WifiFields({ payload, onChange }: { payload: QrWifi; onChange: (payload: QrWifi) => void }) {
  return (
    <div className="grid gap-2">
      <Field label="Rede" value={payload.ssid} onChange={(ssid) => onChange({ ...payload, ssid })} />
      <div className="grid gap-2">
        <Label>Segurança</Label>
        <Select
          value={payload.security}
          onValueChange={(value) =>
            onChange({ ...payload, security: value === 'WEP' || value === 'nopass' ? value : 'WPA' })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WPA">WPA/WPA2</SelectItem>
            <SelectItem value="WEP">WEP</SelectItem>
            <SelectItem value="nopass">Aberta</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {payload.security === 'nopass' ? null : (
        <Field label="Senha" value={payload.password} type="password" onChange={(password) => onChange({ ...payload, password })} />
      )}
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="wifi-hidden">Rede oculta</Label>
        <Switch id="wifi-hidden" checked={payload.hidden} onCheckedChange={(hidden) => onChange({ ...payload, hidden })} />
      </div>
      <p className="text-xs text-muted-foreground">A senha fica neste navegador e entra só no código gerado aqui.</p>
    </div>
  )
}

function ContactFields({ payload, onChange }: { payload: QrContact; onChange: (payload: QrContact) => void }) {
  return (
    <div className="grid gap-2">
      <Field label="Nome" value={payload.name} onChange={(name) => onChange({ ...payload, name })} />
      <Field label="Empresa" value={payload.company} onChange={(company) => onChange({ ...payload, company })} />
      <Field label="Telefone" value={payload.phone} onChange={(phone) => onChange({ ...payload, phone })} />
      <Field label="E-mail" value={payload.email} onChange={(email) => onChange({ ...payload, email })} />
      <Field label="Site" value={payload.website} onChange={(website) => onChange({ ...payload, website })} />
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  maxLength,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  maxLength?: number
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} maxLength={maxLength} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

function defaultPayload(type: 'link' | 'wifi' | 'contact'): QrContent['payload'] {
  if (type === 'link') return { type: 'link', url: '' }
  if (type === 'wifi') return { type: 'wifi', ssid: '', security: 'WPA', password: '', hidden: false }
  return { type: 'contact', name: '', company: '', phone: '', email: '', website: '' }
}
