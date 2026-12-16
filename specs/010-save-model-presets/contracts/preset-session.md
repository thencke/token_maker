# Contract: Preset session (UI state)

## Responsibilities

`MakerScreen` owns:

- `design` — working model
- `activePresetId: string | null` — named preset or null for default/new
- `savedSnapshot: TokenDesign` — baseline for dirty

Derived: `isDirty = !designEquals(design, savedSnapshot)`.

## Rules

1. On successful **save**, persist via storage contract, set `activePresetId` to the saved preset id, set `savedSnapshot` to a deep clone of the saved design (after any fit), clear dirty.
2. On successful **load** of preset `id`, set `design` and `savedSnapshot` from parsed design (post-fit alignment), set `activePresetId` to `id`, clear UI error bags that belong to the previous piece (`svgErrors`, etc.) as appropriate.
3. On **new model** (after dialog resolution), set `design` and `savedSnapshot` from `createDefaultTokenDesign()`, set `activePresetId` to `null`.
4. Camera / OrbitControls MUST NOT be written into or restored from presets.
5. Reloading the page restores only the preset list from storage; working draft is NOT restored (session starts at default unless product later adds otherwise).

## Selector display

- Options: synthetic “Novo modelo” / padrão when `activePresetId === null`, plus each valid preset `displayName`.
- Active option reflects `activePresetId` (or the synthetic default).
- When `isDirty` and `activePresetId !== null`, show an unsaved indicator next to the active name (e.g. `*` or badge “não salvo”).
- When `isDirty` and `activePresetId === null`, still show unsaved indicator on the default option.
