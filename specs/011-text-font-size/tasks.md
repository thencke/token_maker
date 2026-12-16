---
description: "Task list for fixed text font size"
---

# Tasks: Tamanho fixo da fonte de texto

**Input**: Design documents from `/specs/011-text-font-size/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos conforme `plan.md` / `research.md` (Vitest: clamp, parse legado, altura de maiúscula). Sem Playwright obrigatório; validação manual via `quickstart.md` no polish.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/011-text-font-size/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Constantes e helpers de domínio para o tamanho da fonte.

- [X] T001 In `src/domain/token-design.ts`, add `minTextFontSizeMm = 2`, `maxTextFontSizeMm = 20`, `defaultTextFontSizeMm = 6`, and `clampTextFontSizeMm(value: number): number` (non-finite → default; else inclusive clamp to `[2, 20]`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: `fontSizeMm` no modelo, factories, parse/migração e geometria tipográfica — bloqueiam as histórias de UI.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Extend `TextContent` in `src/domain/token-design.ts` with required `fontSizeMm: number`. Set `fontSizeMm: defaultTextFontSizeMm` on `initialElement`, `createFaceElement` default text content, and any other text factories/duplication paths so new texts always carry a size
- [X] T003 Update `src/domain/preset-parse.ts` so missing/invalid `fontSizeMm` becomes `6`, and when `content.kind === 'text'` force `scaleX = 1` and `scaleY = 1` while preserving offsets (FR-012)
- [X] T004 [P] Add `tests/domain/text-font-size.test.ts` covering `clampTextFontSizeMm` bounds/default and `parseTokenDesign` migration (text without `fontSizeMm` → `6`; legacy text scales normalized to `1`)
- [X] T005 Refactor `src/geometry/display-fonts.ts` so text contour helpers accept `fontSizeMm`, size glyphs so capital height ≈ `fontSizeMm`, keep explicit `\n` line splits, and **do not** use box-driven `Math.min(box)*0.45` or `growToFit` to fill the usable box (per `contracts/text-font-size-geometry.md`)
- [X] T006 Update `src/geometry/content-shapes.ts` to pass `content.fontSizeMm` into text/dots/remote paths; derive dots sampling from typographic size instead of `min(box)/14` adaptive box sizing
- [X] T007 [P] Add `tests/geometry/text-font-size-contours.test.ts` asserting capital-letter height for a known label (e.g. `H` / `+10`) is within `0.1` mm of `fontSizeMm` for at least Sans at `6` and one other size

**Checkpoint**: Domínio + geometria produzem letra de tamanho fixo sem UI nova.

---

## Phase 3: User Story 1 - Definir o tamanho da letra (Priority: P1) 🎯 MVP

**Goal**: Campo de tamanho da fonte no painel de texto; preview e export acompanham.

**Independent Test**: No `+10`, mudar o campo para maior/menor; preview muda; download usa a mesma altura.

### Implementation for User Story 1

- [X] T008 [US1] Add font-size number field (mm) to `src/maker/controls/TextControls.tsx` per `contracts/text-font-size-field.md`; on change call `onChange` with `fontSizeMm: clampTextFontSizeMm(...)`; keep label/font/remoteFont unchanged
- [X] T009 [US1] Wire print-warning / contour measurement in `src/maker/controls/TextControls.tsx` (and `src/maker/MakerScreen.tsx` props if needed) to use fixed-size `contentContours` driven by `fontSizeMm`, not box×scale as typographic source
- [X] T010 [US1] Ensure placement/solids callers (`src/geometry/placement.ts`, `src/maker/controls/PlacementDialog.tsx`, `src/geometry/token-solids.ts`) keep working with text sized by `fontSizeMm` (adjust signatures only if required after T005/T006)

**Checkpoint**: Campo + preview + export refletem `fontSizeMm`.

---

## Phase 4: User Story 2 - Texto só se move, não se redimensiona (Priority: P1)

**Goal**: Sem alças de resize em texto; move permanece; outros tipos intactos.

**Independent Test**: Reposicionar → texto sem handles; ícone com handles; move não altera altura da letra.

### Implementation for User Story 2

- [X] T011 [US2] In `src/maker/controls/PlacementDialog.tsx`, skip rendering resize handles when `element.content.kind === 'text'`; keep selection outline and move drag (per `contracts/text-placement-no-resize.md`)
- [X] T012 [US2] Guard text elements so resize paths cannot leave `scaleX`/`scaleY` ≠ `1` (e.g. in `moveElement` / dialog confirm handlers in `PlacementDialog.tsx` or domain helpers used there)

**Checkpoint**: Texto só reposiciona; ícone/QR/SVG ainda redimensionam.

---

## Phase 5: User Story 3 - Tamanho por face e com espelho (Priority: P2)

**Goal**: Tamanhos independentes com espelho off; sincronizados com espelho on; trocas de fonte/label preservam `fontSizeMm`.

**Independent Test**: Espelho off → oposta muda sozinha; espelho on → principal propaga tamanho.

### Implementation for User Story 3

- [X] T013 [US3] Verify and fix if needed that `editActiveElement` / mirror paths in `src/domain/token-design.ts` and `src/maker/MakerScreen.tsx` propagate `fontSizeMm` with the rest of `content` when `mirror` is true, and keep faces independent when false; changing font/label must not reset `fontSizeMm`

**Checkpoint**: Espelho e independência cobertos sem lógica tipográfica duplicada.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação e limpeza.

- [X] T014 [P] Run `npm test` and `npm run build`; fix type errors from `fontSizeMm` across call sites
- [X] T015 Run through `specs/011-text-font-size/quickstart.md` scenarios A–C (and D if a legacy preset is available); note any gaps

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately
- **Foundational (Phase 2)**: Depends on T001 — blocks US1–US3
- **US1 (Phase 3)**: After foundational geometry
- **US2 (Phase 4)**: After US1 contours work in PlacementDialog (can overlap lightly with T010)
- **US3 (Phase 5)**: Mostly verification; after US1 content field exists
- **Polish**: After desired stories

### User Story Dependencies

- **US1**: Needs foundational domain + geometry
- **US2**: Needs text contours in dialog; independent UX from font field but same dialog
- **US3**: Relies on existing mirror; no new storage

### Parallel Opportunities

- T004 and T007 after their code deps
- T014 polish can start once compile-clean

### Parallel Example: Foundational

```bash
# After T005/T006:
Task: "Add tests/geometry/text-font-size-contours.test.ts …"
# After T001–T003:
Task: "Add tests/domain/text-font-size.test.ts …"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1–2 → fixed-size contours
2. Phase 3 → font size field
3. Validate preview/download

### Incremental Delivery

1. MVP (US1)
2. US2 — no text resize handles
3. US3 — mirror check
4. Polish — tests/build/quickstart

---

## Notes

- Quote constraints: `fontSizeMm` inclusive `2..20`, default `6`
- Do not reintroduce box-adaptive text sizing
- Mark tasks `[X]` only when done during `/speckit-implement`
