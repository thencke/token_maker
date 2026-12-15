---
description: "Task list for independent face width and height"
---

# Tasks: Largura e altura independentes da face

**Input**: Design documents from `/specs/004-independent-dimensions/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para o contorno e Playwright para os dois campos. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/004-independent-dimensions/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar que a feature cabe no app Vite já instalado.

- [X] T001 Confirm `package.json` gains no dependency and that `src/domain/token-design.ts`, `src/geometry/profiles.ts`, and `src/maker/controls/MeasureControls.tsx` already exist

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Trocar o tamanho único pelas duas medidas sem mudar ainda o contorno. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Replace `sizeMm` with `widthMm` and `heightMm` on `TokenDesign` in `src/domain/token-design.ts`. Each is an integer from 18 to 250, initial 32. `thicknessMm` stays 1.6 to 8 in steps of 0.2, initial 3. Update `isValidSize` in `src/domain/validate.ts` to accept that range and reject 17, 251, and non-integers. An invalid edit on one axis must keep that axis at its last valid value and leave the other axis unchanged.
- [X] T003 Point every current `sizeMm` reader at both new fields while they are still equal, so the symmetric piece still builds: `src/geometry/profiles.ts`, `src/geometry/token-solids.ts`, `src/domain/qr-preflight.ts`, `src/maker/MakerScreen.tsx`, `src/maker/controls/MeasureControls.tsx`, `src/maker/preview/TokenPreview.tsx`, and the existing files in `tests/domain`, `tests/geometry`, and `tests/export`

**Checkpoint**: Com largura 32 e altura 32, a ficha simétrica atual continua gerando. `sizeMm` não existe mais.

---

## Phase 3: User Story 1 - Definir largura e altura da face (Priority: P1) 🎯 MVP

**Goal**: O designer informa largura e altura da face e obtém retângulo ou oval.

**Independent Test**: Altura 18 mm e largura 32 mm. A pré-visualização e o sólido medem 32 mm por 18 mm. Quadrado vira retângulo. Círculo vira oval. 251 mm numa medida é recusado e a outra medida fica como estava.

### Tests for User Story 1 ⚠️

- [X] T004 [P] [US1] Write `tests/geometry/face-size.test.ts`: equal 32 mm square and circle keep today's square bounding box; square at width 48 and height 24 has bounds 48 by 24; circle at width 40 and height 22 has bounds 40 by 22; announced total height does not change when only `widthMm` or `heightMm` changes
- [X] T005 [P] [US1] Write `tests/domain/face-size.test.ts`: `widthMm` 251 or 17 is rejected and `heightMm` stays 32; `heightMm` 250 is accepted; initial design is `widthMm` 32 and `heightMm` 32

### Implementation for User Story 1

- [X] T006 [US1] Teach `profilePoints` in `src/geometry/profiles.ts` to take `widthMm` and `heightMm`. Circle becomes an ellipse with radii `widthMm / 2` and `heightMm / 2`. Other polygons scale X to `widthMm` and Y to `heightMm` independently. Equal measures keep today's axis-aligned square.
- [X] T007 [US1] Build the face from those two measures in `src/geometry/token-solids.ts`, and show `widthMm × heightMm × total height` in `src/maker/preview/TokenPreview.tsx`
- [X] T008 [US1] Replace the single diameter field with Largura and Altura in `src/maker/controls/MeasureControls.tsx` and `src/maker/MakerScreen.tsx`. Each input is an integer from 18 to 250. The helper text names the 250 mm print bed. Thickness stays 1.6 to 8 mm.
- [X] T009 [US1] Center the 3MF on a 250 mm bed in `src/export/bambu-3mf.ts` by shifting a centered part by 125 mm on X and Y, so a 250 mm face stays within 0 and 250 and a 32 mm face stays fully on the bed

**Checkpoint**: Retângulo e oval saem nas medidas pedidas. A peça 32 por 32 continua simétrica.

---

## Phase 4: User Story 2 - Esticar os demais contornos (Priority: P2)

**Goal**: Os outros cinco contornos ocupam o mesmo retângulo, e o anel recua a mesma folga em cada borda.

**Independent Test**: Largura 50 mm, altura 30 mm, anel ligado. Triângulo, pentágono, hexágono, heptágono e octágono medem 50 por 30. O anel fica dentro da borda.

### Tests for User Story 2 ⚠️

- [X] T010 [P] [US2] Extend `tests/geometry/face-size.test.ts` so triangle, pentagon, hexagon, heptagon, and octagon at 50 by 30 mm fill that box, and the ring band stays inside the outer edge on both axes

### Implementation for User Story 2

- [X] T011 [US2] Inset the ring per axis in `src/geometry/token-solids.ts`: outer ring edge is the face shrunk by `insetMm` on both sides of each axis, and the inner edge shrinks by the ring width as well. Stop using one uniform scale based on a single size.
- [X] T012 [US2] Validate the ring against the shorter axis in `src/domain/validate.ts`: `insetMm + ring width` and content padding must fit in `min(widthMm, heightMm) / 2`, keeping today's clearance margins. Pass `usableWidth = max(0.6, widthMm - 2 * contentPaddingMm)` and `usableHeight = max(0.6, heightMm - 2 * contentPaddingMm)` into content layout in `src/geometry/token-solids.ts` and `src/geometry/content-shapes.ts`

**Checkpoint**: Anel e conteúdo acompanham a face alongada. As duas faces usam a mesma largura e a mesma altura.

---

## Phase 5: User Story 3 - Conferir código e texto na face alongada (Priority: P3)

**Goal**: O código usa o retângulo útil. O texto quebra pela largura e pode passar da borda.

**Independent Test**: Oval 250 por 18 mm bloqueia um código cujo módulo não cabe na altura útil e oferece aplicar a altura só se a sugestão for no máximo 250. A frase "Casa grande do vale" quebra nos espaços num retângulo 48 por 32.

### Tests for User Story 3 ⚠️

- [X] T013 [P] [US3] Write `tests/domain/qr-face-size.test.ts`: module size uses `min(usableWidth, usableHeight)`; a short axis suggests `ceil(1.26 * span / captionScale + 2 * contentPaddingMm)` only when that value is at most 250; applying it writes that axis and leaves the other axis unchanged
- [X] T014 [P] [US3] Extend `tests/domain/text.test.ts`: wrapping uses usable width; a phrase with spaces becomes taller than one line; a single word wider than the usable width keeps a bounds width greater than that usable width

### Implementation for User Story 3

- [X] T015 [US3] Measure the QR module from the rectangular usable area in `src/domain/qr-preflight.ts`, and show one apply button per short axis in `src/maker/controls/QrControls.tsx` and `src/maker/MakerScreen.tsx`. Each suggestion is omitted above 250 mm. The module minimum stays 1.26 mm.
- [X] T016 [US3] Wrap token text to `usableWidth` in `src/geometry/display-fonts.ts`. Grow the block only when it still fits in both `usableWidth` and `usableHeight`. A word with no space that exceeds the edge stays on the piece. Lines must not overlap.

**Checkpoint**: Código ilegível numa face estreita não baixa. Texto longo quebra nos espaços.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Confirmar as histórias juntas no quickstart.

- [X] T017 Run `npm test` and `npm run build` and fix failures in the files above
- [X] T018 Run `npm run test:e2e` for a Playwright check that Largura and Altura are separate and that 251 mm in one field restores the last valid value, in `tests/e2e/face-size.spec.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phase 3+)**: Depend on Foundational. US2 needs the two-measure outline from US1. US3 needs the usable rectangle from US2
- **Polish (Phase 6)**: Depends on US1, US2, and US3

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational. No dependency on US2 or US3
- **User Story 2 (P2)**: Starts after US1's `profilePoints(shape, widthMm, heightMm)` exists
- **User Story 3 (P3)**: Starts after US2's usable width and height exist

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Profile and validation before the screen
- Story complete before the next priority

### Parallel Opportunities

- T004 and T005 can run together
- T013 and T014 can run together
- T006 and T009 touch different files and can run together after T004 and T005 exist

---

## Parallel Example: User Story 1

```bash
# Tests for User Story 1 together:
Task: "Write tests/geometry/face-size.test.ts"
Task: "Write tests/domain/face-size.test.ts"

# Different files after those tests:
Task: "Teach profilePoints in src/geometry/profiles.ts"
Task: "Center the 3MF on a 250 mm bed in src/export/bambu-3mf.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Rectangle 48 by 24 mm and oval 40 by 22 mm

### Incremental Delivery

1. Setup + Foundational → symmetric 32 by 32 still builds
2. User Story 1 → two fields, rectangle, oval, 250 mm bed
3. User Story 2 → stretched polygons and per-axis ring
4. User Story 3 → QR on the short side and text wrap on usable width
5. Polish → `npm test`, `npm run build`, Playwright

### Parallel Team Strategy

After Foundational, one person can own the outline (US1) and, after that lands, another can own the QR axis suggestions (US3) only once the usable rectangle from US2 exists.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Commit after each task or logical group only when the user asks
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
