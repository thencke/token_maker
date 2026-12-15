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
    const project = JSON.parse(strFromU8(entries['Metadata/project_settings.config'])) as { filament_colour: string[] }
    expect(project.filament_colour).toEqual(['#000000', '#E4BD68'])
    const model = strFromU8(entries['3D/3dmodel.model'])
    expect(model).toMatch(/z="[0-9]+\.[0-9]{5}"/)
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
