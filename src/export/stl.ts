import { STLExporter } from 'three/addons/exporters/STLExporter.js'
import type { BufferGeometry } from 'three'
import { Mesh, MeshStandardMaterial } from 'three'

const exporter = new STLExporter()

export function geometryToStl(geometry: BufferGeometry): Blob {
  const mesh = new Mesh(geometry, new MeshStandardMaterial())
  const data = exporter.parse(mesh, { binary: true })
  const bytes = data instanceof DataView ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new TextEncoder().encode(String(data))
  return new Blob([bytes], { type: 'model/stl' })
}
