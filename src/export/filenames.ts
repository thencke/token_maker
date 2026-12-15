import { resolvedFace, type FaceSide, type TokenDesign } from '../domain/token-design'

export function exportFilename(design: TokenDesign, extension: string, face?: FaceSide): string {
  const content = resolvedFace(design, face ?? 'principal').content
  const label =
    content.kind === 'text'
      ? content.label
      : content.kind === 'icon'
        ? content.emoji.trim()
          ? `emoji-${content.emoji}`
          : content.icon
        : content.kind === 'qr'
          ? content.payload.type
          : content.fileName || 'custom'
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const prefix = face ? `token-${face}` : 'token'
  return `${prefix}-${content.kind}-${slug || 'piece'}.${extension}`
}
