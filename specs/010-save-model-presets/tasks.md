---
description: "Task list for save model presets"
---

# Tasks: Presets salvos do modelo

**Input**: Design documents from `/specs/010-save-model-presets/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest (equality, parse, storage) e Playwright (save/reload/selector/new/overwrite). Escrever o teste da história antes da implementação correspondente quando indicado.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/010-save-model-presets/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Factory do modelo padrão sem compartilhar referência mutável.

- [X] T001 Add `createDefaultTokenDesign()` in `src/domain/token-design.ts` returning a deep clone of `initialTokenDesign` (`structuredClone`). Do not mutate the exported constant. Export the function for MakerScreen and tests

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Equality, parse e storage — bloqueiam todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 [P] Create `src/domain/design-equality.ts` with `cloneTokenDesign(design)` and `designEquals(a, b)` comparing the full `TokenDesign` structurally (including nested faces, elements, content unions). Camera and UI-only state are out of scope
- [X] T003 [P] Create `src/domain/preset-parse.ts` with `parseTokenDesign(unknown): TokenDesign | null` validating shapes, enums, numeric fields, content discriminators, and nested rings/elements per existing domain types. Reject invalid input with `null`
- [X] T004 Create `src/domain/preset-storage.ts` implementing `STORAGE_KEY = 'token-maker.presets.v1'`, `normalizePresetName`, `nameKey`, `listPresets`, `savePreset`, `deletePreset`, `getPreset` per `specs/010-save-model-presets/contracts/preset-storage.md`. Names: trim required; empty invalid; collision → `needs-overwrite` unless overwrite confirmed. Persist `{ version: 1, presets }`. Catch quota/security errors and return typed failure messages. Sort list by `savedAt` descending
- [X] T005 [P] Add `tests/domain/design-equality.test.ts` covering equal clones, inequality after a field change, and deep independence of clones
- [X] T006 [P] Add `tests/domain/preset-parse.test.ts` accepting a valid `initialTokenDesign` JSON round-trip and rejecting missing shape / bad content kind
- [X] T007 Add `tests/domain/preset-storage.test.ts` with mockable `localStorage`: save+list, empty name reject, case-insensitive collision needs overwrite, overwrite updates design, delete removes, write failure does not pretend success

**Checkpoint**: Domínio de presets testável sem React.

---

## Phase 3: User Story 1 - Salvar o modelo atual com um nome (Priority: P1) 🎯 MVP

**Goal**: Salvar a peça com nome no localStorage e vê-la no seletor após reload.

**Independent Test**: Montar peça distinta → Salvar "Ficha ferramentas" → reload → preset na lista → carregar reconstitui a peça.

### Tests for User Story 1

- [X] T008 [P] [US1] Add `tests/e2e/model-presets.spec.ts` scenario: change thickness (or shape), click Salvar, type "Ficha ferramentas", confirm; reload; open preset selector; select the preset; assert the control reflects the saved value. Clear storage before test

### Implementation for User Story 1

- [X] T009 [P] [US1] Create `src/maker/controls/SavePresetDialog.tsx` following `PlacementDialog` overlay pattern (`role="dialog"`, Escape cancels): name `Input`, optional list of existing presets to pick for overwrite path, Confirm/Cancel. Empty name blocked. Collision triggers explicit overwrite confirmation before calling `onSave`
- [X] T010 [US1] Create `src/maker/controls/PresetControls.tsx` with preset `Select`, Salvar button opening `SavePresetDialog`, and optional error text for storage failures. Wire props: `presets`, `activePresetId`, `isDirty`, `onSave`, `onSelect` (select can be no-op load until US2 if needed — prefer calling `onSelect` always)
- [X] T011 [US1] In `src/maker/MakerScreen.tsx`, add session state (`activePresetId`, `savedSnapshot` via `cloneTokenDesign(createDefaultTokenDesign())`), load `listPresets` on mount, render `PresetControls` in the header, implement save (new + overwrite) updating storage and session per `contracts/preset-session.md`, and load preset into `design` when selected (needed for e2e reconstitution). Align `savedSnapshot` after `fitDesign` so auto-fit does not leave dirty. Use Portuguese labels: Salvar, seletor de modelos, etc.

**Checkpoint**: Salvar + reload + carregar funciona.

---

## Phase 4: User Story 2 - Alternar entre presets salvos (Priority: P1)

**Goal**: Trocar presets pelo seletor; com dirty, perguntar salvar/descartar/cancelar.

**Independent Test**: Dois presets → alternar → peça acompanha; dirty → Cancelar mantém peça e seletor.

### Tests for User Story 2

- [X] T012 [P] [US2] Extend `tests/e2e/model-presets.spec.ts`: create two presets with distinct shapes/sizes; switch between them and assert controls; with dirty changes, attempt switch and Cancel — design and selector unchanged; Discard applies the other preset

### Implementation for User Story 2

- [X] T013 [P] [US2] Create `src/maker/controls/UnsavedChangesDialog.tsx` with actions Salvar, Descartar, Cancelar per `contracts/preset-dialogs.md`
- [X] T014 [US2] In `src/maker/MakerScreen.tsx` / `PresetControls.tsx`, when selecting another preset while dirty, show `UnsavedChangesDialog`; Salvar opens `SavePresetDialog` then proceeds; Descartar loads target; Cancelar aborts. Clean switch loads immediately

**Checkpoint**: Alternância e diálogo de dirty cobertos.

---

## Phase 5: User Story 3 - Criar um novo modelo zerado (Priority: P1)

**Goal**: Botão Novo com salvar/descartar/cancelar; resultado = `createDefaultTokenDesign()`.

**Independent Test**: Peça custom → Novo → Salvar "Temp" → padrão + "Temp" na lista; Novo → Descartar → padrão sem preset novo.

### Tests for User Story 3

- [X] T015 [P] [US3] Extend `tests/e2e/model-presets.spec.ts`: Novo → Descartar resets to default controls; Novo → Salvar name persists preset and resets; Cancel leaves design unchanged; clean default may skip dialog or discard harmlessly

### Implementation for User Story 3

- [X] T016 [US3] Add Novo button in `src/maker/controls/PresetControls.tsx` and wire in `src/maker/MakerScreen.tsx`: if dirty (or always when not clean-default), show `UnsavedChangesDialog`; on proceed set design/snapshot from `createDefaultTokenDesign()` and `activePresetId = null`. Skip prompt when already clean default (US3.6)

**Checkpoint**: Fluxo de novo modelo completo.

---

## Phase 6: User Story 4 - Preset ativo e estado não salvo (Priority: P2)

**Goal**: Seletor mostra ativo (ou Novo/padrão) e indicador dirty.

**Independent Test**: Carregar preset → nome ativo; Novo → ativo vira padrão; editar → badge não salvo.

### Tests for User Story 4

- [X] T017 [P] [US4] Extend `tests/e2e/model-presets.spec.ts`: after load, selector shows active name; after Novo, synthetic default selected; after edit, unsaved indicator visible (`data-dirty` or accessible text)

### Implementation for User Story 4

- [X] T018 [US4] In `src/maker/controls/PresetControls.tsx`, include synthetic “Novo modelo” option when `activePresetId === null`, mark active preset, show unsaved indicator when `isDirty` per `contracts/preset-session.md`. Add delete control with confirm that unlinks per `contracts/preset-dialogs.md` (`deletePreset`, clear `activePresetId` if matched, baseline snapshot to current design)

**Checkpoint**: Estado ativo/dirty/remoção claros na UI.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Mensagens de erro, limpeza, validação quickstart.

- [X] T019 Surface storage/parse failure messages in `src/maker/MakerScreen.tsx` / `PresetControls.tsx` (FR-013); never mark saved on failure
- [X] T020 Run `npm test -- tests/domain/design-equality.test.ts tests/domain/preset-parse.test.ts tests/domain/preset-storage.test.ts` and `npm run test:e2e -- tests/e2e/model-presets.spec.ts`; fix failures until green per `quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately
- **Foundational (Phase 2)**: After T001; blocks all stories
- **US1 → US2 → US3 → US4**: Sequential preferred (same MakerScreen/PresetControls files); US2/US3 reuse dialogs from US1 shell
- **Polish**: After stories

### User Story Dependencies

- **US1**: After Phase 2 — MVP
- **US2**: Needs US1 selector/save shell + UnsavedChangesDialog
- **US3**: Needs US2 dialog pattern (or US1 Save + Unsaved)
- **US4**: Needs selector from US1 and Novo from US3

### Parallel Opportunities

- T002 || T003; T005 || T006 after their modules
- T009 || T008 (dialog vs e2e draft)
- T013 || T012

### Parallel Example: Foundational

```bash
Task: "Create src/domain/design-equality.ts"
Task: "Create src/domain/preset-parse.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1–2 domain
2. Phase 3 save + reload + load
3. Validate e2e save path

### Incremental Delivery

1. US1 save/load
2. US2 switch + dirty dialog
3. US3 new model
4. US4 active/dirty/delete
5. Polish + full quickstart

---

## Notes

- Labels and dialog copy in Portuguese
- Code identifiers in English
- Exhaustive switches over unions end with `never` checks
- No new npm dependencies
