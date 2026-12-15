const allowedTags = new Set(['g', 'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'svg'])
const filledTags = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline'])
const maxShapes = 64

export function sanitizeSvg(source: string): string {
  if (!source.trim()) {
    throw new Error('The selected file is not an SVG.')
  }
  if (typeof DOMParser === 'undefined') {
    throw new Error('SVG uploads require a browser.')
  }
  const document = new DOMParser().parseFromString(source, 'image/svg+xml')
  if (document.querySelector('parsererror')) throw new Error('This SVG could not be parsed.')
  const root = document.documentElement
  if (root.localName.toLowerCase() !== 'svg') throw new Error('The selected file is not an SVG.')
  if (root.querySelector('text, tspan')) {
    throw new Error('Convert SVG text and strokes to filled paths first.')
  }

  for (const element of Array.from(root.querySelectorAll('*'))) {
    const tag = element.localName.toLowerCase()
    if (!allowedTags.has(tag)) {
      element.remove()
      continue
    }
    if (!filledTags.has(tag)) continue
    const fill = element.getAttribute('fill')
    const stroke = element.getAttribute('stroke')
    if (fill === 'none' && stroke && stroke !== 'none') {
      throw new Error('Convert SVG text and strokes to filled paths first.')
    }
    element.setAttribute('fill', '#000000')
    element.setAttribute('stroke', 'none')
  }

  const count = root.querySelectorAll([...filledTags].join(',')).length
  if (count === 0) throw new Error('Convert SVG text and strokes to filled paths first.')
  if (count > maxShapes) throw new Error('Use an SVG with 64 shapes or fewer.')
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  return new XMLSerializer().serializeToString(root)
}
