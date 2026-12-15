import { unzipSync, strFromU8 } from 'fflate'
import { describe, expect, it } from 'vitest'
import { filamentByHex } from '../../src/domain/filament-catalog'
import { evaluateQr } from '../../src/domain/qr-preflight'
import { initialTokenDesign, withSoleElement } from '../../src/domain/token-design'
import { buildThreemf } from '../../src/export/bambu-3mf'
import { buildToken } from '../../src/geometry/token-solids'

describe('bambu 3mf', () => {
  it('packs two extruders and the exact filament colours', async () => {
    const design = {
      ...initialTokenDesign,
      baseColor: filamentByHex('#000000') ?? initialTokenDesign.baseColor,
      detailColor: filamentByHex('#E4BD68') ?? initialTokenDesign.detailColor,
    }
    const solids = await buildToken(design)
    const blob = buildThreemf(design, solids.base, solids.detail)
    const entries = unzipSync(new Uint8Array(await blob.arrayBuffer()))
    expect(entries['3D/3dmodel.model']).toBeTruthy()
    expect(entries['Metadata/model_settings.config']).toBeTruthy()
    expect(entries['Metadata/project_settings.config']).toBeTruthy()
    const settings = strFromU8(entries['Metadata/model_settings.config'])
    expect(settings).toContain('extruder" value="1"')
    expect(settings).toContain('extruder" value="2"')
    expect(settings.match(/<model_instance>/g)).toHaveLength(1)
    expect(settings).toContain('object_id" value="3"')
    const project = JSON.parse(strFromU8(entries['Metadata/project_settings.config'])) as {
      name: string
      version: string
      filament_colour: string[]
      filament_self_index: string[]
      filament_extruder_variant: string[]
      extruder_variant_list: string[]
    }
    expect(project.name).toBe('project_settings')
    expect(project.version).toBe('02.09.02.62')
    expect(project.filament_colour).toEqual(['#000000', '#E4BD68'])
    expect(project.filament_self_index).toEqual(['1', '2'])
    expect(project.filament_extruder_variant).toHaveLength(project.filament_colour.length)
    expect(project.extruder_variant_list).toEqual(['Direct Drive Standard'])
    const model = strFromU8(entries['3D/3dmodel.model'])
    expect(model).toContain('BambuStudio-02.09.02.62')
    expect(model).toMatch(/z="[0-9]+\.[0-9]{5}"/)
    expect(model.match(/<item /g)).toHaveLength(1)
    expect(model).toContain('<component objectid="1"/>')
    expect(model).toContain('<component objectid="2"/>')
    const meshes = [...model.matchAll(/<mesh>([\s\S]*?)<\/mesh>/g)]
    expect(meshes).toHaveLength(2)
    for (const mesh of meshes) expect(boundaryEdgeCount(mesh[1])).toBe(0)
    expect(
      evaluateQr({
        ...design,
        principal: withSoleElement(design.principal, {
          content: { kind: 'qr', payload: { type: 'link', url: '' }, caption: '', quietZoneModules: 4 },
        }),
      }).canExport,
    ).toBe(false)
  })
})

function boundaryEdgeCount(objectXml: string): number {
  const triangles = [...objectXml.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"\/>/g)]
  const edges = new Map<string, number>()
  for (const triangle of triangles) {
    const ids = [Number(triangle[1]), Number(triangle[2]), Number(triangle[3])]
    const pairs: [number, number][] = [
      [ids[0], ids[1]],
      [ids[1], ids[2]],
      [ids[2], ids[0]],
    ]
    for (const [start, end] of pairs) {
      const key = start < end ? `${start}:${end}` : `${end}:${start}`
      edges.set(key, (edges.get(key) ?? 0) + 1)
    }
  }
  let open = 0
  for (const count of edges.values()) {
    if (count !== 2) open += 1
  }
  return open
}
