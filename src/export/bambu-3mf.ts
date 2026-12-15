import { zipSync, strToU8 } from 'fflate'
import type { BufferGeometry } from 'three'
import projectSettings from '../assets/bambu-project-template/project_settings.json'
import type { TokenDesign } from '../domain/token-design'

const bedCenterMm = 125
const filamentCount = 2
const nozzleVariantCount = 3
const bambuStudioVersion = '02.09.02.62'
const printerSettingsId = 'Bambu Lab P2S 0.4 nozzle'
const printSettingsId = '0.20mm Standard @BBL P2S'
const filamentSettingsId = 'Bambu PLA Basic @BBL P2S'
const extruderVariant = 'Direct Drive Standard'

// Filament keys stored once per nozzle variant in the system profile. The captured
// template repeats that trio for both slots, which Bambu Studio 02.09 rejects.
const filamentVariantKeys = new Set([
  'filament_flow_ratio',
  'filament_max_volumetric_speed',
  'filament_ramming_volumetric_speed',
  'filament_pre_cooling_temperature',
  'filament_ramming_travel_time',
  'filament_ramming_volumetric_speed_nc',
  'filament_pre_cooling_temperature_nc',
  'filament_ramming_travel_time_nc',
  'filament_retraction_length',
  'filament_retract_length_nc',
  'filament_retract_length_toolchange',
  'filament_retract_restart_extra_toolchange',
  'filament_z_hop',
  'filament_z_hop_types',
  'filament_retract_restart_extra',
  'filament_retraction_speed',
  'filament_deretraction_speed',
  'filament_retraction_minimum_travel',
  'filament_retract_when_changing_layer',
  'filament_wipe',
  'filament_wipe_distance',
  'filament_retract_before_wipe',
  'filament_long_retractions_when_cut',
  'filament_retraction_distances_when_cut',
  'long_retractions_when_ec',
  'retraction_distances_when_ec',
  'nozzle_temperature_initial_layer',
  'nozzle_temperature',
  'filament_flush_volumetric_speed',
  'filament_flush_temp',
  'filament_flush_temp_fast',
  'filament_enable_overhang_speed',
  'filament_bridge_speed',
  'filament_overhang_1_4_speed',
  'filament_overhang_2_4_speed',
  'filament_overhang_3_4_speed',
  'filament_overhang_4_4_speed',
  'filament_overhang_totally_speed',
  'override_process_overhang_speed',
  'volumetric_speed_coefficients',
  'filament_adaptive_volumetric_speed',
  'filament_preheat_temperature_delta',
  'filament_cooling_before_tower',
  'slow_down_min_speed',
])

const printerVariantKeys = new Set([
  'nozzle_volume',
  'retraction_length',
  'z_hop',
  'retract_lift_above',
  'retract_lift_below',
  'z_hop_types',
  'retraction_speed',
  'deretraction_speed',
  'retraction_minimum_travel',
  'retract_when_changing_layer',
  'wipe',
  'wipe_distance',
  'retract_before_wipe',
  'retract_length_toolchange',
  'retract_restart_extra',
  'retract_restart_extra_toolchange',
  'long_retractions_when_cut',
  'retraction_distances_when_cut',
  'printer_extruder_id',
  'printer_extruder_variant',
  'print_extruder_variant',
  'hotend_cooling_rate',
  'hotend_cooling_rate_on_rack',
  'hotend_heating_rate',
  'nozzle_flush_dataset',
])

interface SolidPart {
  id: number
  name: string
  extruder: string
  geometry: BufferGeometry
}

export function buildThreemf(design: TokenDesign, base: BufferGeometry, detail: BufferGeometry): Blob {
  const parts = solidParts(base, detail)
  const settings = projectConfig(design)
  const files = {
    '[Content_Types].xml': strToU8(contentTypes),
    '_rels/.rels': strToU8(relationships),
    '3D/3dmodel.model': strToU8(modelXml(parts)),
    'Metadata/model_settings.config': strToU8(modelSettings(parts)),
    'Metadata/project_settings.config': strToU8(JSON.stringify(settings)),
  }
  const zipped = zipSync(files, { level: 0 })
  return new Blob([zipped], { type: 'model/3mf' })
}

function solidParts(base: BufferGeometry, detail: BufferGeometry): SolidPart[] {
  return [
    { id: 1, name: 'base', extruder: '1', geometry: base },
    { id: 2, name: 'detail', extruder: '2', geometry: detail },
  ].filter((part) => vertexCount(part.geometry) > 0)
}

function projectConfig(design: TokenDesign): Record<string, unknown> {
  const settings: Record<string, unknown> = { ...(projectSettings as Record<string, unknown>) }
  for (const [key, value] of Object.entries(settings)) {
    if (filamentVariantKeys.has(key)) {
      const pair = standardValues(value, filamentCount)
      if (pair) settings[key] = pair
    } else if (printerVariantKeys.has(key)) {
      const selected = standardValues(value, 1)
      if (selected) settings[key] = selected
    }
  }
  delete settings.type
  delete settings.instantiation
  delete settings.compatible_printers
  return {
    ...settings,
    name: 'project_settings',
    from: 'project',
    version: bambuStudioVersion,
    printer_settings_id: printerSettingsId,
    print_settings_id: printSettingsId,
    filament_settings_id: [filamentSettingsId, filamentSettingsId],
    filament_colour: [design.baseColor.hex, design.detailColor.hex],
    filament_type: ['PLA', 'PLA'],
    filament_self_index: ['1', '2'],
    filament_extruder_variant: [extruderVariant, extruderVariant],
    extruder_variant_list: [extruderVariant],
    different_settings_to_system: ['', 'filament_colour', 'filament_colour', ''],
  }
}

function standardValues(value: unknown, copies: number): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined
  const storedAsVariants = value.length === nozzleVariantCount || value.length === nozzleVariantCount * filamentCount
  if (!storedAsVariants) return undefined
  return Array.from({ length: copies }, () => String(value[0]))
}

function modelXml(parts: SolidPart[]): string {
  const assembly = parts.length > 1 ? `\n    ${assemblyXml(parts)}` : ''
  return `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Application">BambuStudio-${bambuStudioVersion}</metadata>
  <resources>
    ${parts.map((part) => objectXml(part)).join('\n    ')}${assembly}
  </resources>
  <build>
    <item objectid="${buildObjectId(parts)}"/>
  </build>
</model>`
}

function assemblyXml(parts: SolidPart[]): string {
  const components = parts.map((part) => `<component objectid="${part.id}"/>`).join('')
  return `<object id="${buildObjectId(parts)}" name="token" type="model"><components>${components}</components></object>`
}

function buildObjectId(parts: SolidPart[]): number {
  if (parts.length <= 1) return parts[0]?.id ?? 1
  return Math.max(...parts.map((part) => part.id)) + 1
}

function objectXml(part: SolidPart): string {
  const position = part.geometry.getAttribute('position')
  const vertices: string[] = []
  const triangles: string[] = []
  const indexByVertex = new Map<string, number>()
  for (let index = 0; index < position.count; index += 3) {
    const corners: number[] = []
    for (let offset = 0; offset < 3; offset += 1) {
      const x = (position.getX(index + offset) + bedCenterMm).toFixed(5)
      const y = (position.getY(index + offset) + bedCenterMm).toFixed(5)
      const z = position.getZ(index + offset).toFixed(5)
      const key = `${x} ${y} ${z}`
      let vertexIndex = indexByVertex.get(key)
      if (vertexIndex === undefined) {
        vertexIndex = vertices.length
        indexByVertex.set(key, vertexIndex)
        vertices.push(`<vertex x="${x}" y="${y}" z="${z}"/>`)
      }
      corners.push(vertexIndex)
    }
    if (corners[0] === corners[1] || corners[1] === corners[2] || corners[2] === corners[0]) continue
    triangles.push(`<triangle v1="${corners[0]}" v2="${corners[1]}" v3="${corners[2]}"/>`)
  }
  return `<object id="${part.id}" name="${part.name}" type="model"><mesh><vertices>${vertices.join('')}</vertices><triangles>${triangles.join('')}</triangles></mesh></object>`
}

function modelSettings(parts: SolidPart[]): string {
  const objectId = buildObjectId(parts)
  const objectName = parts.length > 1 ? 'token' : (parts[0]?.name ?? 'token')
  const volumes = parts
    .map(
      (part) => `    <part id="${part.id}" subtype="normal_part">
      <metadata key="name" value="${part.name}"/>
      <metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/>
      <metadata key="extruder" value="${part.extruder}"/>
    </part>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<config>
  <object id="${objectId}">
    <metadata key="name" value="${objectName}"/>
    <metadata key="extruder" value="1"/>
${volumes}
  </object>
  <plate>
    <metadata key="plater_id" value="1"/>
    <model_instance>
      <metadata key="object_id" value="${objectId}"/>
      <metadata key="instance_id" value="0"/>
    </model_instance>
  </plate>
</config>`
}

function vertexCount(geometry: BufferGeometry): number {
  return geometry.getAttribute('position')?.count ?? 0
}

const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
  <Default Extension="config" ContentType="text/xml"/>
</Types>`

const relationships = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`
