import { zipSync, strToU8 } from 'fflate'
import type { BufferGeometry } from 'three'
import projectSettings from '../assets/bambu-project-template/project_settings.json'
import type { TokenDesign } from '../domain/token-design'

const bedCenterMm = 125

export function buildThreemf(design: TokenDesign, base: BufferGeometry, detail: BufferGeometry): Blob {
  const settings = {
    ...(projectSettings as Record<string, unknown>),
    filament_colour: [design.baseColor.hex, design.detailColor.hex],
    filament_type: ['PLA', 'PLA'],
  }
  const model = modelXml(base, detail)
  const files = {
    '[Content_Types].xml': strToU8(contentTypes),
    '_rels/.rels': strToU8(relationships),
    '3D/3dmodel.model': strToU8(model),
    'Metadata/model_settings.config': strToU8(modelSettings),
    'Metadata/project_settings.config': strToU8(JSON.stringify(settings)),
  }
  const zipped = zipSync(files, { level: 0 })
  return new Blob([zipped], { type: 'model/3mf' })
}

function modelXml(base: BufferGeometry, detail: BufferGeometry): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Application">BambuStudio-02.06.00.00</metadata>
  <resources>
    ${objectXml(1, 'base', base)}
    ${objectXml(2, 'detail', detail)}
  </resources>
  <build>
    <item objectid="1"/>
    <item objectid="2"/>
  </build>
</model>`
}

function objectXml(id: number, name: string, geometry: BufferGeometry): string {
  const position = geometry.getAttribute('position')
  const vertices: string[] = []
  const triangles: string[] = []
  for (let index = 0; index < position.count; index += 3) {
    const start = vertices.length
    for (let offset = 0; offset < 3; offset += 1) {
      const x = (position.getX(index + offset) + bedCenterMm).toFixed(5)
      const y = (position.getY(index + offset) + bedCenterMm).toFixed(5)
      const z = position.getZ(index + offset).toFixed(5)
      vertices.push(`<vertex x="${x}" y="${y}" z="${z}"/>`)
    }
    triangles.push(`<triangle v1="${start}" v2="${start + 1}" v3="${start + 2}"/>`)
  }
  return `<object id="${id}" name="${name}" type="model"><mesh><vertices>${vertices.join('')}</vertices><triangles>${triangles.join('')}</triangles></mesh></object>`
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

const modelSettings = `<?xml version="1.0" encoding="UTF-8"?>
<config>
  <object id="1">
    <metadata key="name" value="base"/>
    <metadata key="extruder" value="1"/>
  </object>
  <object id="2">
    <metadata key="name" value="detail"/>
    <metadata key="extruder" value="2"/>
  </object>
  <plate>
    <metadata key="plater_id" value="1"/>
    <model_instance>
      <metadata key="object_id" value="1"/>
      <metadata key="instance_id" value="0"/>
    </model_instance>
    <model_instance>
      <metadata key="object_id" value="2"/>
      <metadata key="instance_id" value="0"/>
    </model_instance>
  </plate>
</config>`
