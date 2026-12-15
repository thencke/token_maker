import { activeElement, resolvedFace, type FaceSide, type TokenDesign } from '../domain/token-design'

export function exportFilename(design: TokenDesign, extension: string, face?: FaceSide, elementIndex?: number): string {
  const resolved = resolvedFace(design, face ?? 'principal')
  const index = elementIndex ?? 1
  const element = resolved.elements[index - 1] ?? activeElement(resolved)
  if (!element) return `${face ? `token-${face}` : 'token'}-empty.${extension}`
  const content = element.content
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
  const prefix = face ? `token-${face}-${index}` : 'token'
  return `${prefix}-${content.kind}-${slug || 'piece'}.${extension}`
}
