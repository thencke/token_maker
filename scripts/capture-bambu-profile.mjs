import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = '/Applications/BambuStudio.app/Contents/Resources/profiles'
const index = new Map()

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry)
    if (statSync(fullPath).isDirectory()) {
      walk(fullPath)
    } else if (entry.endsWith('.json')) {
      index.set(entry.slice(0, -'.json'.length), fullPath)
    }
  }
}

walk(root)

function resolveProfile(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Cycle at ${name}`)
  seen.add(name)
  const filePath = index.get(name)
  if (!filePath) throw new Error(`Missing profile ${name}`)
  const json = JSON.parse(readFileSync(filePath, 'utf8'))
  const parent = json.inherits ? resolveProfile(json.inherits, seen) : {}
  return { ...parent, ...json }
}

const machine = resolveProfile('Bambu Lab P2S 0.4 nozzle')
const process = resolveProfile('0.20mm Standard @BBL P2S')
const filament = resolveProfile('Bambu PLA Basic @BBL P2S')
const project = { ...machine, ...process, ...filament }

for (const [key, value] of Object.entries(filament)) {
  if (Array.isArray(value) && Array.isArray(project[key])) {
    project[key] = [...project[key], ...project[key]]
  }
}

project.filament_colour = ['#545454', '#E4BD68']
project.filament_type = ['PLA', 'PLA']
project.from = 'token-maker'
delete project.inherits

writeFileSync(
  'src/assets/bambu-project-template/project_settings.json',
  JSON.stringify(project),
)
console.log('keys', Object.keys(project).length)
