---
description: "Task list for custom element placement on a token face"
---

# Tasks: Posicionamento personalizado dos elementos da ficha

**Input**: Design documents from `/specs/005-custom-element-placement/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para o limite do contorno e Playwright para a janela. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/005-custom-element-placement/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar que a feature cabe no app Vite já instalado.

- [X] T001 Confirm `package.json` gains no dependency and that `src/domain/token-design.ts`, `src/geometry/token-solids.ts`, `src/geometry/content-shapes.ts`, and `src/maker/MakerScreen.tsx` already exist

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Trocar o conteúdo único pela lista de elementos, ainda centralizados. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Replace `FaceDesign.content` with `elements` and `activeElementId` in `src/domain/token-design.ts`. Each `FaceElement` has `id`, `content`, `contentPaddingMm`, `offsetXmm`, and `offsetYmm`. `offsetXmm` and `offsetYmm` start at 0. Remove `contentPaddingMm` from `Ring`. Initial principal element id is `element-1`, text `+10`, font `sans`, padding 4. Initial opposite `elements` is `[]` and `activeElementId` is null. Cap the list at 6. `faceHasFeature` is true when the ring is enabled or any element has text, an icon, a code, or a non-empty drawing. Export `paddingBounds`: minimum is `insetMm + widthMm` when the ring is enabled and 0.4 otherwise; maximum is `min(widthMm, heightMm) / 2 - 0.3`. Export `withSoleElement` so existing fixtures can replace the single element.
- [X] T003 Move padding checks off the ring in `src/domain/validate.ts`. `isFaceRingValid` still rejects `widthMm < 0.6`, `insetMm < 0`, and `insetMm + widthMm >= min(widthMm, heightMm) / 2 - 0.3`. `commitDesign` rejects a design when any element padding is below that face's minimum. A padding edit that is empty, non-finite, negative, or `>= maximum` keeps the previous padding. Export `commitElementPadding` for that rule.
- [X] T004 Point every `face.content` and `ring.contentPaddingMm` reader at the element list, with offsets still at 0, in `src/geometry/token-solids.ts`, `src/domain/qr-preflight.ts`, `src/export/qr-flat.ts`, `src/export/filenames.ts`, `src/maker/MakerScreen.tsx`, `src/maker/controls/RingControls.tsx`, and the fixtures in `tests/domain`, `tests/geometry`, and `tests/export`. `buildToken` unions every element contour with the ring at the face detail height. `evaluateQr` uses the selected element's `contentPaddingMm`. An empty opposite face still exports when the principal face is valid. Update `tests/e2e/dual-face.spec.ts` so the opposite face gets one element before QR is chosen, and the alert still contains `Face oposta`.

**Checkpoint**: A ficha com um elemento no centro reproduz a marcação atual. `FaceDesign.content` e `Ring.contentPaddingMm` não existem mais.

---

## Phase 3: User Story 1 - Mover o desenho para fora do centro (Priority: P1) 🎯 MVP

**Goal**: O designer arrasta a marcação única na vista de cima e, ao confirmar, a peça deixa o centro sem sair do contorno.

**Independent Test**: Arrastar o `+10` para cima, confirmar, e medir o sólido acima do centro. Cancelar não muda o sólido. Texto que já sai da borda no centro permanece em `0, 0`.

### Tests for User Story 1 ⚠️

- [X] T005 [P] [US1] Write `tests/geometry/placement.test.ts`: a centered square contour inside a 32 mm square accepts offset `0, 10` and rejects a raw offset that would cross the outer edge by returning the largest `t` in `[0, 1]` along the line back to the origin; a contour that already crosses at `0, 0` stays at `0, 0` and is locked; empty contours stay at the requested offset; the margin inside the edge is 0.05 mm
- [X] T006 [P] [US1] Write `tests/geometry/placed-content.test.ts`: `buildToken` with the principal text offset `0, 8` moves the detail bounds up compared with offset `0, 0`, and the union stays inside the 32 mm face

### Implementation for User Story 1

- [X] T007 [US1] Add `src/geometry/placement.ts` with `translateContours`, `contoursFit`, `clampOffset`, and `placementLocked`. Limit polygon is `profilePoints`. A point fits only when it is inside and at least 0.05 mm from every edge. `clampOffset` binary-searches `t` from the requested offset toward `0, 0`.
- [X] T008 [US1] Apply `clampOffset` before extruding each element in `src/geometry/token-solids.ts`. On the opposite face, translate in outward-view millimeters and then keep `mirrorPointsX`. Add async `fitDesign` in `src/geometry/placement.ts` that clamps each padding down to the maximum from `paddingBounds` when the face shrinks, then reclamps offsets, and copies the principal face onto the opposite face when mirror is on.
- [X] T009 [US1] Call `fitDesign` from `src/maker/MakerScreen.tsx` before `buildToken`, and only rebuild when the fitted design differs. Add `src/maker/controls/PlacementDialog.tsx`: modal title `Reposicionar`, top-down SVG in millimeters with +Y up, ring as a non-interactive guide, drag one element, `Centralizar`, `Confirmar`, and `Cancelar`. An element locked by `placementLocked` does not drag and shows `Este elemento já passa da borda. Reduza o conteúdo ou aumente a face para poder movê-lo.` The 3D preview reads only the confirmed design.
- [X] T010 [US1] Show `Reposicionar` in `src/maker/MakerScreen.tsx` only when the editing face has at least one element. Confirm writes `offsetXmm` and `offsetYmm`. Cancel leaves the design unchanged.

**Checkpoint**: Uma marcação sai do centro só depois de confirmar e permanece inteira no contorno.

---

## Phase 4: User Story 2 - Posicionar cada face por conta própria (Priority: P2)

**Goal**: Cada face guarda o seu deslocamento, e o espelho copia o elemento movido para o outro lado.

**Independent Test**: Com o espelho desligado, offset da principal não altera a oposta. Com o espelho ligado, confirmar um arraste grava o mesmo offset nos dois lados e a janela não oferece a face oposta.

### Tests for User Story 2 ⚠️

- [X] T011 [P] [US2] Extend `tests/domain/mirror.test.ts`: mirroring copies `elements` and offsets; turning mirror off keeps the copy; editing the opposite element afterward leaves the principal offset unchanged
- [X] T012 [P] [US2] Extend `tests/geometry/placed-content.test.ts`: opposite offset `0, 8` with mirror off does not move the principal detail the same way, and mirror on places the readable mark on both faces

### Implementation for User Story 2

- [X] T013 [US2] In `src/maker/controls/PlacementDialog.tsx`, show `Face principal` and `Face oposta` only when mirror is off. Switching faces keeps both drafts. Confirm writes every face touched in that opening. When mirror is on, hide those buttons, show `A face oposta acompanha a face principal.`, and write the principal draft onto both faces.

**Checkpoint**: Faces independentes com o espelho desligado. Espelho ligado move os dois lados juntos.

---

## Phase 5: User Story 3 - Colocar mais de um elemento na mesma face (Priority: P3)

**Goal**: A face aceita até seis elementos, cada um com afastamento e lugar, empilhados no centro até o designer separá-los.

**Independent Test**: Adicionar um segundo elemento, encolher um sem encolher o outro, arrastar os dois para lados opostos e ver duas marcas na mesma altura de detalhe. O sétimo é recusado.

### Tests for User Story 3 ⚠️

- [X] T014 [P] [US3] Write `tests/domain/elements.test.ts`: add appends an empty centered text and selects it; the seventh add returns null and keeps six; remove keeps the other offsets and selects the element behind; `commitElementPadding` on one element does not change the other; padding below the ring minimum or `>= min(width, height) / 2 - 0.3` is rejected
- [X] T015 [P] [US3] Extend `tests/geometry/placed-content.test.ts`: two icons with offsets `0, 8` and `0, -8` both appear in the detail bounds, and the detail thickness stays the face `detailHeightMm` of 0.8 rather than 1.6. Two QR elements export filenames `token-principal-1-` and `token-principal-2-` from `src/export/filenames.ts`

### Implementation for User Story 3

- [X] T016 [US3] Add `src/maker/controls/ElementList.tsx` with add, remove, and selection. New element uses `paddingBounds` so the default 4 mm is raised to the minimum or lowered under the maximum. At six elements, disable add and show `Uma face aceita até seis elementos.` Content kind, fields, and `Afastamento do conteúdo` edit only `activeElementId`. Removing the last element hides those fields and `Reposicionar`.
- [X] T017 [US3] In `src/maker/MakerScreen.tsx` and `src/domain/qr-preflight.ts`, name blockers `Face principal, elemento N` or `Face oposta, elemento N` with N starting at 1. Key SVG errors by element id. Render one SVG button and one PNG button per exportable QR element. `src/export/filenames.ts` includes the 1-based index: `token-<face>-<index>-<kind>-<slug>.<ext>`. `src/export/qr-flat.ts` reads that element's QR payload and quiet zone. The placement window draws later elements above earlier ones.

**Checkpoint**: Dois elementos saem do centro separados. O sétimo não entra. Cada código tem a própria referência plana.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: A suíte inteira e o roteiro de `quickstart.md` fecham a feature.

- [X] T018 Run `npm test` and `npm run test:e2e` from the repo root and fix regressions in `src/` or `tests/` until both pass. Add `tests/e2e/placement.spec.ts`: open `Reposicionar`, drag the initial text, cancel, and see the draft discarded on reopen; drag, confirm, reopen, and see the text still away from the center. With mirror off, move only the opposite face. Add a second element and assert the add button disables at six only after six elements exist.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup. Blocks all stories
- **User Story 1 (Phase 3)**: Depends on Foundational
- **User Story 2 (Phase 4)**: Depends on User Story 1 dialog
- **User Story 3 (Phase 5)**: Depends on Foundational. UI add/remove can follow User Story 1 so the dialog already draws a list
- **Polish (Phase 6)**: Depends on Stories 1, 2, and 3

### User Story Dependencies

- **User Story 1 (P1)**: Runnable after Foundational. MVP
- **User Story 2 (P2)**: Extends the dialog from User Story 1
- **User Story 3 (P3)**: Uses the element list from Foundational and the dialog from User Story 1

### Parallel Opportunities

- T005 and T006 can be written together
- T011 and T012 can be written together
- T014 and T015 can be written together
- After T010, T013 and T016 touch different files and can proceed together until T017, which edits `MakerScreen.tsx`

---

## Parallel Example: User Story 1

```bash
# Tests first:
# tests/geometry/placement.test.ts
# tests/geometry/placed-content.test.ts

# Then, in order:
# src/geometry/placement.ts
# src/geometry/token-solids.ts
# src/maker/controls/PlacementDialog.tsx
# src/maker/MakerScreen.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3
3. Stop and check one confirmed drag on the initial `+10`

### Incremental Delivery

1. Foundation: one centered element matches today
2. User Story 1: drag, confirm, cancel
3. User Story 2: independent faces and mirror
4. User Story 3: up to six elements and per-element QR files

### Task counts

- Setup: 1
- Foundational: 3
- User Story 1: 6
- User Story 2: 3
- User Story 3: 4
- Polish: 1
- Total: 18
