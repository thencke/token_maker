# Contract: Preset dialogs

## UnsavedChangesDialog

Shown when the user requests **new model** or **switch preset** while `isDirty` is true (and, for new model, optionally skip when already default and clean — see spec US3.6).

| Action | Result |
|--------|--------|
| Salvar | Opens/continues into `SavePresetDialog`; on successful save, proceed with the pending action (new or switch). |
| Descartar | Proceed with pending action without writing storage. |
| Cancelar / Escape / backdrop | Abort; leave `design`, `activePresetId`, and selector unchanged. |

Accessibility: `role="dialog"`, `aria-modal="true"`, focusable actions, Escape = Cancelar.

## SavePresetDialog

Used by explicit **Salvar** and by UnsavedChangesDialog → Salvar.

| Field / control | Behavior |
|-----------------|----------|
| Nome (text) | Required after trim. |
| Lista de existentes | Selecting one fills the name for overwrite path. |
| Confirmar | If `nameKey` free → save new. If collision → show overwrite confirmation before writing. |
| Cancelar / Escape | Close without save; pending outer action (if any) does not proceed. |

Overwrite confirmation MUST be explicit (second step or clear confirm button) before replacing an existing preset’s `design`.

## Delete

Removing a preset asks for simple confirmation. Deleting the active preset leaves the current `design` in memory, sets `activePresetId` to `null` only if it matched the deleted id, and keeps `savedSnapshot` as-is (likely dirty relative to default — acceptable) or re-baselines to current design as “unnamed draft”; prefer: keep design, `activePresetId = null`, `savedSnapshot = clone(design)` so dirty clears (user still has the piece, just unlinked). Document choice in implementation notes if diverging; recommended: keep piece, unlink, clear dirty against current design.
