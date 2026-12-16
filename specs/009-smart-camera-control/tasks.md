---
description: "Task list for smart camera control"
---

# Tasks: Controle inteligente da câmera

**Input**: Design documents from `/specs/009-smart-camera-control/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` pedem Vitest para a pose e Playwright para preservar ângulo e reset por face.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/009-smart-camera-control/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Helper puro da pose padrão, sem Three.js.

- [X] T001 Add `src/maker/preview/camera-pose.ts` exporting `CameraPose`, `defaultCameraPose(face: FaceSide)` per `specs/009-smart-camera-control/contracts/camera-pose.md`: principal looks from +Z, opposite from −Z, same distance, `up` `(0,1,0)`, exhaustive `switch` with `never` default

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Cena/câmera estáveis no preview e prop `viewFace`.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Refactor `src/maker/preview/TokenPreview.tsx` so renderer, scene, lights, camera and `OrbitControls` mount once while the host exists; update meshes/materials when `base`/`detail`/colors change without recreating camera or controls; accept `viewFace: FaceSide`; follow `specs/009-smart-camera-control/contracts/preview-camera-policy.md`
- [X] T003 In `src/maker/MakerScreen.tsx`, pass `viewFace={design.mirror ? 'principal' : design.activeFace}` into `TokenPreview`

**Checkpoint**: Trocar espessura não remonta a câmera. Ainda falta aplicar poses por face e o e2e.

---

## Phase 3: User Story 1 - Ver a face em edição de cima ao trocar o seletor (Priority: P1) 🎯 MVP

**Goal**: Trocar Face principal / Face oposta aplica a vista padrão dessa face.

**Independent Test**: Clicar Face oposta → câmera em −Z (vista da oposta). Clicar Face principal → câmera em +Z.

### Tests for User Story 1

- [X] T004 [P] [US1] Add `tests/maker/camera-pose.test.ts`: `defaultCameraPose('principal').position.z > target.z`; `defaultCameraPose('opposite').position.z < target.z`; distances equal; both `up` are `(0,1,0)`

### Implementation for User Story 1

- [X] T005 [US1] In `src/maker/preview/TokenPreview.tsx`, when `viewFace` changes (and on first ready geometry), apply `defaultCameraPose(viewFace)` to `camera.position` / `camera.up` / `controls.target` then `controls.update()`. Expose `data-view-face` and `data-camera-z` on the mount for tests. Re-clicking the active face must not reset (no `viewFace` change)

**Checkpoint**: Seletor de face move a câmera para a vista correta.

---

## Phase 4: User Story 2 - Manter o ângulo ao ajustar parâmetros (Priority: P1)

**Goal**: Orbitar e mudar parâmetros preserva o ponto de vista.

**Independent Test**: Orbitar, mudar `#token-thickness`, `data-camera-z` permanece aproximadamente o mesmo.

### Tests for User Story 2

- [X] T006 [P] [US2] Add `tests/e2e/smart-camera.spec.ts`: after STL enabled, orbit the canvas, change `#token-thickness`, assert `data-camera-z` stays within a small epsilon of the post-orbit value

### Implementation for User Story 2

- [X] T007 [US2] Verify/fix mesh-update path in `src/maker/preview/TokenPreview.tsx` so geometry and color updates never call `defaultCameraPose` or recreate controls; keep updating `data-camera-z` from the live camera for assertions

**Checkpoint**: Editar espessura não volta à vista de cima.

---

## Phase 5: User Story 3 - Reset só na troca de face após ângulo livre (Priority: P2)

**Goal**: Ângulo livre é descartado ao trocar de face; depois disso, parâmetros voltam a preservar o novo ângulo.

**Independent Test**: Orbitar na principal → Face oposta (vista padrão oposta) → orbitar → mudar parâmetro (preserva) → Face principal (vista padrão principal).

### Tests for User Story 3

- [X] T008 [US3] Extend `tests/e2e/smart-camera.spec.ts`: after a custom orbit on principal, click Face oposta and expect `data-view-face=opposite` and `data-camera-z < 0`; orbit again, change thickness, z preserved; click Face principal and expect `data-view-face=principal` and `data-camera-z > 0`

### Implementation for User Story 3

- [X] T009 [US3] Confirm face-change reset in `src/maker/preview/TokenPreview.tsx` always replaces the session viewpoint (no restore of prior face angle); document nothing else needed if T005 already applies pose on every `viewFace` change

**Checkpoint**: Reset intencional só na troca efetiva de face.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final.

- [X] T010 Run `npm test -- tests/maker/camera-pose.test.ts` and `npm run test:e2e -- tests/e2e/smart-camera.spec.ts`; fix failures until green per `specs/009-smart-camera-control/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately
- **Foundational (Phase 2)**: Depends on T001 — blocks all stories
- **US1 (Phase 3)**: After Phase 2
- **US2 (Phase 4)**: After Phase 2 (benefits from US1 mount attrs)
- **US3 (Phase 5)**: After US1 reset behavior exists
- **Polish**: After desired stories

### User Story Dependencies

- **US1**: Needs T001–T003
- **US2**: Needs stable scene from T002
- **US3**: Needs US1 face reset + US2 preserve behavior

### Parallel Opportunities

- T004 can run in parallel with T005 once T001 exists
- T006 can be drafted while T007 lands

---

## Parallel Example: User Story 1

```bash
Task: "Add tests/maker/camera-pose.test.ts …"
Task: "In TokenPreview apply defaultCameraPose on viewFace change …"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. T001–T003 foundation
2. T004–T005 face switching
3. Validate face buttons move the camera

### Incremental Delivery

1. US1 → face-aware default views
2. US2 → no reset on parameter edits
3. US3 → free orbit then intentional face reset
4. T010 quickstart validation

---

## Notes

- No new npm dependencies
- Do not persist camera in `TokenDesign`
- Mirror forces `viewFace` to `principal`
