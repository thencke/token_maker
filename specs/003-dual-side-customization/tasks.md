---
description: "Task list for dual-face token customization"
---

# Tasks: Personalização das duas faces da ficha

**Input**: Design documents from `/specs/003-dual-side-customization/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para altura, espelho, bolso e malha, e Playwright para o seletor e o bloqueio. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/003-dual-side-customization/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar que a feature cabe no app Vite já instalado.

- [X] T001 Confirm `package.json` gains no dependency and that `src/domain`, `src/geometry`, `src/maker` and `tests` already exist for this feature

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: A peça passa a ter duas faces sem mudar ainda o sólido de uma face só. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Move `content`, `ring`, `featureStyle` and `detailHeightMm` into `FaceDesign` on `TokenDesign` in `src/domain/token-design.ts`. `principal` starts as text `+10` font `sans`, ring enabled `widthMm` 1.9 `insetMm` 0 `contentPaddingMm` 4, `featureStyle` `raised`, `detailHeightMm` 0.8. `opposite` starts as text label `""`, ring disabled with the same 1.9 / 0 / 4 numbers, `raised`, 0.8. Piece fields stay `shape` `square`, `sizeMm` 32 (18 to 80, step 1), `thicknessMm` 3 (1.6 to 8, step 0.2), base Black `#000000`, detail Jade White `#FFFFFF`. `mirror` starts `false`. `activeFace` starts `principal`.
- [X] T003 Add `resolvedFace`, `setMirror`, `faceHasFeature`, `announcedHeight`, `inwardPocketMm` and `engravedInsertMm` in `src/domain/token-design.ts`. Height is `thicknessMm` plus `detailHeightMm` of each resolved face whose style is `raised` and that has a ring or content; round to 0.1 mm. The initial piece stays 3.8 mm. Inward budget is `thicknessMm - 0.4`. One inward face uses `min(detailHeightMm, budget)`. Two inward faces each use `min(detailHeightMm, budget / 2)`. Engraved insert stays `max(0.3, detailHeightMm * 0.55)` when the pocket was not reduced, and `min(pocket * 0.55, max(0.3, detailHeightMm * 0.55))` when it was.
- [X] T004 Validate both faces' rings in `src/domain/validate.ts`. Each ring keeps width minimum 0.6 mm, inset minimum 0, and content padding inside the face. `commitDesign` rejects the whole edit when either ring is invalid.
- [X] T005 Point current readers at `principal` so the one-face piece still builds: `src/geometry/token-solids.ts`, `src/geometry/content-shapes.ts`, `src/domain/qr-preflight.ts`, `src/export/filenames.ts`, `src/export/qr-flat.ts`, `src/maker/MakerScreen.tsx`, and the existing files in `tests/domain`, `tests/geometry` and `tests/export`.

**Checkpoint**: A ficha inicial ainda mede 3,8 mm e os testes atuais compilam contra `principal`.

---

## Phase 3: User Story 1 - Colocar um conteúdo próprio em cada face (Priority: P1) 🎯 MVP

**Goal**: Texto, ícone, código ou desenho podem ser diferentes em cada face, e o download traz os dois.

**Independent Test**: Espelho desligado, `+5` na principal e estrela na oposta. Girar a peça mostra os dois. O STL contém os dois. Código inválido na oposta bloqueia o download e a mensagem diz `Face oposta`.

### Tests for User Story 1 ⚠️

- [X] T006 [P] [US1] Write `tests/geometry/two-face-content.test.ts`: opposite star and principal `+5` both add detail; opposite contours are mirrored in X; empty opposite text adds no opposite detail; union `minZ` is 0. Text stays within 8 characters of `A–Z`, `a–z`, `0–9`, space, `+`, `−`, `!`, `?`.
- [X] T007 [P] [US1] Write `tests/domain/qr-face.test.ts`: module size uses that face's `contentPaddingMm`; the other face's padding does not change it. A blocked opposite code makes piece export fail with a message prefixed `Face oposta:`. A ready code on each face can name both downloads.

### Implementation for User Story 1

- [X] T008 [US1] Change `contentContours` in `src/geometry/content-shapes.ts` to take one face `Content`, including QR caption and quiet zone from that content.
- [X] T009 [US1] Build both faces in `src/geometry/token-solids.ts`, mirror opposite contours with `mirrorPointsX` in `src/geometry/profiles.ts`, and translate meshes so the lowest Z is 0.
- [X] T010 [US1] Evaluate QR per face in `src/domain/qr-preflight.ts` using that face's ring, margin and style and the piece size and colors. Prefix blockers with `Face principal:` or `Face oposta:`.
- [X] T011 [US1] Name flat files by face in `src/export/filenames.ts` and render one face in `src/export/qr-flat.ts` (`token-principal-...` and `token-opposite-...`).
- [X] T012 [US1] Add face selection and per-face content editing in `src/maker/controls/FaceControls.tsx` and `src/maker/MakerScreen.tsx`. Show SVG/PNG only for faces whose content is QR, enabled only when the whole piece can export. An invalid emoji, drawing or code on either face blocks every download.

**Checkpoint**: Conteúdos diferentes nas duas faces saem no STL. A ficha inicial, com a oposta lisa, continua igual.

---

## Phase 4: User Story 2 - Variar anel e estilo em cada face (Priority: P2)

**Goal**: Anel, estilo e altura de detalhe são de cada face. A altura anunciada e o 3MF acompanham.

**Independent Test**: Anel só na principal, principal nivelada, oposta em relevo de 0,8 mm. A altura é a espessura mais 0,8 mm. As duas faces em baixo-relevo de 1,2 mm com espessura 1,6 mm ainda baixam, sem furo.

### Tests for User Story 2 ⚠️

- [X] T013 [P] [US2] Write `tests/domain/face-fit.test.ts` for the 0.4 mm web: thickness 1.6 and one inward face keeps pocket 1.2; both inward faces at 1.2 get pocket 0.6; raised faces add no pocket; announced height is 3.8 for the initial piece, thickness plus one 0.8 relief, and 4.6 when both resolved faces are raised 0.8 with content on a 3 mm base.
- [X] T014 [P] [US2] Write `tests/geometry/two-face-style.test.ts`: ring only on the principal changes the detail; flush principal plus raised 0.8 opposite makes union height thickness + 0.8 and `minZ` 0; both engraved at 1.2 mm on a 1.6 mm base still builds a non-empty body.

### Implementation for User Story 2

- [X] T015 [US2] Apply each face's ring, `featureStyle` and clamped pocket in `src/geometry/token-solids.ts`. Raised detail stays outside the face. Flush fills the pocket. Engraved sits at the inner end of the pocket. Base and detail do not overlap.
- [X] T016 [US2] Bind ring and feature controls to the active face in `src/maker/MakerScreen.tsx`. Shape, size, thickness and the two colors stay on the piece. `announcedHeight` in `src/maker/preview/TokenPreview.tsx` reads the two-face total.

**Checkpoint**: Anel e estilo divergem por face, e a legenda de altura acompanha só o relevo que existe.

---

## Phase 5: User Story 3 - Repetir a face principal com o modo espelho (Priority: P3)

**Goal**: Ligar o espelho esconde a escolha de face e reaplica a principal na oposta.

**Independent Test**: Ligar "Espelhar faces" depois de personalizar a oposta substitui essa face. Mudar o texto da principal muda as duas. Desligar conserva a cópia e uma edição seguinte da oposta deixa a principal quieta.

### Tests for User Story 3 ⚠️

- [X] T017 [P] [US3] Write `tests/domain/mirror.test.ts`: `setMirror(design, true)` copies `principal` onto `opposite`, forces `activeFace` to `principal`, and `resolvedFace` of the opposite is the principal. `setMirror(design, false)` keeps that copy. A later opposite edit does not change `principal`.
- [X] T018 [P] [US3] Write `tests/e2e/dual-face.spec.ts`: "Espelhar faces" hides "Face oposta"; turning it off shows the button again; a code with an empty address on the opposite face disables STL and the alert contains `Face oposta`.

### Implementation for User Story 3

- [X] T019 [US3] Hide the face buttons while `mirror` is on in `src/maker/controls/FaceControls.tsx`, and make every face edit rewrite both faces from the principal in `src/maker/MakerScreen.tsx` via `setMirror` and `resolvedFace`.

**Checkpoint**: O espelho mantém as duas faces iguais e a leitura por fora continua a da história 1.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Confirmar que as histórias juntas seguem o quickstart.

- [X] T020 Run `npm test` and `npm run build` and fix failures in the files above
- [X] T021 Run `npm run test:e2e` for `tests/e2e/dual-face.spec.ts` and `tests/e2e/layout.spec.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phase 3+)**: Depend on Foundational. US2 and US3 build on the two-face solid from US1
- **Polish (Phase 6)**: Depends on US1, US2 and US3

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational. No dependency on US2 or US3
- **User Story 2 (P2)**: Starts after US1's two-face mesh exists, because ring and style are applied on that mesh
- **User Story 3 (P3)**: Starts after the face selector from US1 exists. Mirror reuses the same mesh path

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Domain helpers before the mesh
- Mesh before the screen
- Story complete before the next priority

### Parallel Opportunities

- T006 and T007 can run together
- T013 and T014 can run together
- T017 and T018 can run together
- T008 and T010 touch different files and can run together after the tests exist

---

## Parallel Example: User Story 1

```bash
# Tests for User Story 1 together:
Task: "Write tests/geometry/two-face-content.test.ts"
Task: "Write tests/domain/qr-face.test.ts"

# Different files after those tests:
Task: "Change contentContours in src/geometry/content-shapes.ts"
Task: "Evaluate QR per face in src/domain/qr-preflight.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Text on one face and a star on the other, then download STL

### Incremental Delivery

1. Setup + Foundational → one-face piece still builds
2. User Story 1 → two contents and per-face QR files
3. User Story 2 → independent ring, style and height
4. User Story 3 → mirror switch
5. Polish → `npm test`, `npm run build`, Playwright

### Parallel Team Strategy

After Foundational, one person can own the mesh (US1/US2) and another the mirror tests (US3) only after the face selector lands.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Commit after each task or logical group only when the user asks
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
