---
description: "Task list for resizing elements on a token face"
---

# Tasks: Redimensionar os elementos da ficha

**Input**: Design documents from `/specs/006-resize-face-elements/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para a escala e Playwright para a alça. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/006-resize-face-elements/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar que a feature cabe na janela de posicionamento já instalada.

- [X] T001 Confirm `package.json` gains no dependency and that `src/domain/token-design.ts`, `src/geometry/placement.ts`, and `src/maker/controls/PlacementDialog.tsx` already exist

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Guardar escala 1 sem mudar o desenho atual. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Add required `scaleX` and `scaleY` to `FaceElement` in `src/domain/token-design.ts`. Both initial values are 1, including `createFaceElement` and the initial `+10` element. `withSoleElement` must keep a patch that sets either scale. Update every `FaceElement` object literal in `tests/` so `scaleX` and `scaleY` are 1 unless a test sets another value

**Checkpoint**: Com as duas escalas em 1, a marcação coincide com a do afastamento. O campo existe em todo elemento.

---

## Phase 3: User Story 1 - Mudar o tamanho de um elemento (Priority: P1) 🎯 MVP

**Goal**: A moldura deixa o desenho mais estreito ou mais alto, com o lado oposto parado, e a peça só muda ao confirmar.

**Independent Test**: Arrastar a alça leste de um quadrado de 8 mm centrado até x = 8. A esquerda permanece em -4, a largura passa a 12 e a altura não muda. Cancelar na janela devolve a escala 1.

### Tests for User Story 1 ⚠️

- [X] T003 [P] [US1] Write `tests/geometry/resize.test.ts`: `scaleContours` with `scaleX` 1 and `scaleY` 1 returns the same points; east handle on a square from -4 to 4, offset `[0, 0]`, scales `[1, 1]`, pointer x = 8, keeps the left edge at -4, sets width 12 and leaves `scaleY` at 1; west handle with pointer x = -8 keeps the right edge at 4; north-east pointer `[8, 6]` changes both scales and keeps the south-west corner at `[-4, -4]`

### Implementation for User Story 1

- [X] T004 [US1] Add `scaleContours`, `contourBounds`, and `resizeByHandle` in `src/geometry/placement.ts`. Handles are `n`, `s`, `e`, `w`, `ne`, `nw`, `se`, and `sw`. Side handles change one scale. Corner handles change both from the pointer without restoring the previous ratio. The opposite edge or corner stays at the same face coordinate, and `offsetXmm` / `offsetYmm` are recomputed from that fixed edge
- [X] T005 [US1] Scale each element with `scaleContours` before `clampOffset` in `src/geometry/token-solids.ts`, and show eight handles with `data-handle` and `data-element-id` on the selected element in `src/maker/controls/PlacementDialog.tsx`. Dragging a handle updates the draft scale and offset. Dragging the interior still changes only the offset. Confirm and cancel keep the existing dialog behavior

**Checkpoint**: Uma alça confirmada muda o sólido. Escala 1 continua igual a hoje.

---

## Phase 4: User Story 2 - Respeitar o contorno e o tamanho mínimo (Priority: P2)

**Goal**: A alça para no contorno e em 1 mm. Um código pequeno demais continua sem download.

**Independent Test**: Pedir uma borda em x = 40 numa face de 32 mm e receber o maior tamanho que ainda passa em `contoursFit`. Encolher abaixo de 1 mm deixa o lado em 1 mm. `scaleX` 0.2 num código que cabia em 80 mm bloqueia a exportação.

### Tests for User Story 2 ⚠️

- [X] T006 [P] [US2] Extend `tests/geometry/resize.test.ts`: an east drag to x = 40 on a 32 mm square stops with every scaled point inside the profile and the left edge still at its start; a drag that would make the width 0.2 mm stops at 1 mm
- [X] T007 [P] [US2] Write `tests/domain/qr-scale.test.ts`: a QR that exports at `scaleX` 1 and `scaleY` 1 on an 80 mm face does not export when both scales are 0.2, and the blocker from `faceQrBlockers` still contains `Face principal, elemento 1`

### Implementation for User Story 2

- [X] T008 [US2] In `resizeByHandle` and in `fitDesign` in `src/geometry/placement.ts`, keep each changed side at least 1 mm and binary-search the largest step between the current box and the requested box that still passes `contoursFit`. When the face shrinks, reduce `scaleX`, `scaleY`, and the offset until the element fits, without creating a side below 1 mm
- [X] T009 [US2] In `src/domain/qr-preflight.ts`, set the module to `min(fittedSide * scaleX, fittedSide * scaleY) / span`, where `fittedSide` is `min(usableWidth, usableHeight) * captionScale`. Scales of 1 must leave the current module unchanged

**Checkpoint**: Nada confirmado sai do contorno ou fica com um lado menor que 1 mm. O código encolhido bloqueia.

---

## Phase 5: User Story 3 - Dar um tamanho a cada elemento e a cada face (Priority: P3)

**Goal**: Cada elemento guarda a própria escala. O afastamento daquele elemento volta as duas escalas a 1. O espelho copia as escalas.

**Independent Test**: Dois elementos, mudar o afastamento do segundo e ver o primeiro permanecer com `scaleX` 2. Ligar o espelho copia `scaleY` 1.5 para a face oposta.

### Tests for User Story 3 ⚠️

- [X] T010 [P] [US3] Extend `tests/domain/mirror.test.ts`: `setMirror` copies `scaleX` and `scaleY`; after mirror turns off, changing the opposite scales leaves the principal scales unchanged

### Implementation for User Story 3

- [X] T011 [US3] In `src/maker/controls/ElementList.tsx`, when `commitElementPadding` returns a new `contentPaddingMm`, also set that element's `scaleX` and `scaleY` to 1 and leave every other element's scales untouched. The placement draft already copies the whole principal face while mirror is on, so both faces receive the new scales on confirm

**Checkpoint**: Afastamento zera só a escala daquele elemento. Espelho replica as duas escalas.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: A suíte inteira e o roteiro de `quickstart.md` fecham a feature.

- [X] T012 Run `npm test` and `npm run test:e2e` from the repo root and fix regressions in `src/` or `tests/`. Add `tests/e2e/resize.spec.ts`: open Reposicionar, drag the east handle of `element-1`, cancel, and see `data-scale-x` back at `1`; drag again, confirm, reopen, and see `data-scale-x` still different from `1` while `data-scale-y` stays `1`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup. Blocks all stories
- **User Story 1 (Phase 3)**: Depends on Foundational
- **User Story 2 (Phase 4)**: Depends on the resize function from User Story 1
- **User Story 3 (Phase 5)**: Depends on Foundational. The padding reset can follow User Story 1
- **Polish (Phase 6)**: Depends on Stories 1, 2, and 3

### User Story Dependencies

- **User Story 1 (P1)**: Runnable after Foundational. MVP
- **User Story 2 (P2)**: Tightens `resizeByHandle` from User Story 1
- **User Story 3 (P3)**: Uses the scales stored in Foundational

### Parallel Opportunities

- T006 and T007 can be written together
- T008 and T009 touch different files after the tests exist
- T010 can be written while T011 waits on the element list

---

## Parallel Example: User Story 1

```bash
# Test first:
# tests/geometry/resize.test.ts

# Then, in order:
# src/geometry/placement.ts
# src/geometry/token-solids.ts
# src/maker/controls/PlacementDialog.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3
3. Stop and check one confirmed east-handle drag on the initial `+10`

### Incremental Delivery

1. Foundation: scales exist and stay at 1
2. User Story 1: frame, handles, confirm
3. User Story 2: contour and 1 mm limit, QR module
4. User Story 3: per-element padding reset and mirror copy

### Task counts

- Setup: 1
- Foundational: 1
- User Story 1: 3
- User Story 2: 4
- User Story 3: 2
- Polish: 1
- Total: 12
