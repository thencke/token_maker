---
description: "Task list for duplicating face elements"
---

# Tasks: Duplicar elementos da ficha

**Input**: Design documents from `/specs/008-duplicate-face-elements/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para a cópia e Playwright para o menu. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/008-duplicate-face-elements/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Invólucro visual do menu de contexto já oferecido pelo Base UI instalado.

- [X] T001 Add `src/components/ui/context-menu.tsx` wrapping `@base-ui/react/context-menu` Root, Trigger, Portal, Positioner, Popup and Item, with the same popover surface used by `src/components/ui/select.tsx`. No new dependency

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: A regra de copiar, recusar e espelhar. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Add `duplicateAvailability` and `duplicateFaceElement` in `src/domain/token-design.ts`. `DuplicateTarget` is `same-face` or `other-face`. A face holds at most `maxElementsPerFace` (6). The copy gets a new `crypto.randomUUID()`, `structuredClone` of `content`, and the same `contentPaddingMm`, `offsetXmm`, `offsetYmm`, `scaleX` and `scaleY`. Same-face insert is at the source index plus one and becomes `activeElementId`. Other-face appends on the destination, selects the copy and sets `activeFace` to that side. `ring`, `featureStyle` and `detailHeightMm` stay on their faces. When the copied padding is below `paddingBounds(...).minimum` of the destination ring, raise it to that minimum; when it is not below `maximum`, use `maximum - 0.05`; if no valid padding remains, return the same design. Refusal reasons, verbatim: `Uma face aceita até seis elementos.`; `A face oposta repete a face principal.`; `A face oposta aceita até seis elementos.`; `A face principal aceita até seis elementos.` Missing id disables both commands with `reason` `null`. The switch on `DuplicateTarget` ends in a `never` check. Do not mutate the input design

**Checkpoint**: A função devolve um desenho novo só quando o comando está habilitado.

---

## Phase 3: User Story 1 - Repetir um elemento na mesma face (Priority: P1) 🎯 MVP

**Goal**: O menu do controle numerado duplica o elemento na mesma face e seleciona a cópia.

**Independent Test**: No controle "1 Texto", Duplicar cria "2 Texto" selecionado com o mesmo "+10". Mudar a cópia não muda o original.

### Tests for User Story 1

- [X] T003 [P] [US1] Extend `tests/domain/elements.test.ts`: duplicating `element-1` with offset `3`/`-2`, scales `1.4`/`0.8` and a `remoteFont` inserts the copy at index 1, selects its new id, clones `content` so editing the copy label leaves `+10` on the original, and leaves `opposite` as the same object. Closing is not involved. A missing id returns the same design

### Implementation for User Story 1

- [X] T004 [US1] In `src/maker/controls/ElementList.tsx` and `src/maker/MakerScreen.tsx`, open the context menu from each numbered element button (`data-element-id` set, left click still only selects). Items, in order: `Duplicar`, `Duplicar na outra face`. `Duplicar` calls `duplicateFaceElement` with `same-face` and stores the result through the existing `update`. The add control (`aria-label` `Adicionar elemento`) stays outside the menu. Follow `specs/008-duplicate-face-elements/contracts/element-context-menu.md`

**Checkpoint**: Duplicar na mesma face atualiza a lista e a pré-visualização. A outra face, sem espelho, não muda.

---

## Phase 4: User Story 2 - Levar o mesmo elemento para a outra face (Priority: P2)

**Goal**: Duplicar na outra face grava a cópia lá e passa a edição para essa face.

**Independent Test**: Com o espelho desligado, duplicar um ícone da principal para a oposta deixa a principal intacta, seleciona a cópia na oposta e conserva o anel de cada face.

### Tests for User Story 2

- [X] T005 [P] [US2] Extend `tests/domain/elements.test.ts`: `other-face` appends the clone, sets `activeFace` to `opposite`, keeps principal ids and `activeElementId`, and keeps both rings. A destination ring `{ enabled: true, widthMm: 2, insetMm: 4 }` on a 32 mm face raises copied padding `4` to `6`. When the editing face is `opposite`, the full-principal reason is `A face principal aceita até seis elementos.`

### Implementation for User Story 2

- [X] T006 [US2] In `src/maker/controls/ElementList.tsx`, enable `Duplicar na outra face` from `duplicateAvailability(...).otherFace.enabled` and call `duplicateFaceElement` with `other-face`. After the update, the numbered list is the face now in `activeFace`, and the copy button has `aria-pressed` true

**Checkpoint**: A face de origem permanece. A edição mostra a cópia na face de destino.

---

## Phase 5: User Story 3 - Conviver com o modo espelho e com o limite da face (Priority: P3)

**Goal**: O espelho repete a lista e recusa a outra face. Seis elementos recusam o destino cheio.

**Independent Test**: Com o espelho ligado, Duplicar aparece dos dois lados e Duplicar na outra face fica indisponível. Com seis elementos, Duplicar não cria o sétimo.

### Tests for User Story 3

- [X] T007 [P] [US3] Extend `tests/domain/elements.test.ts`: six elements make `sameFace.enabled` false and `duplicateFaceElement` return the same design, with reason `Uma face aceita até seis elementos.` Mirror makes `otherFace.reason` `A face oposta repete a face principal.` and `other-face` return the same design. `same-face` while mirrored writes the new list to both faces with the same ids and leaves `activeFace` as `principal`. Five on the editing face and six on the other leaves only `other-face` disabled, with reason `A face oposta aceita até seis elementos.`

### Implementation for User Story 3

- [X] T008 [US3] In `src/maker/controls/ElementList.tsx`, disable each item when `duplicateAvailability` says so. For every non-null `reason`, show that exact sentence in a paragraph with `data-slot="duplicate-reason"`. A disabled item does not change the design. Escape and a click outside leave the design unchanged because the menu closes without calling `duplicateFaceElement`

**Checkpoint**: Espelho e teto de seis ficam visíveis no menu e não criam elemento indevido.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: O fluxo na tela, do menu até a outra face.

- [X] T009 [P] Add `tests/e2e/duplicate-element.spec.ts` covering `specs/008-duplicate-face-elements/quickstart.md`: right-click `1 Texto`, Escape leaves one element, `Duplicar` creates pressed `2 Texto` with the same `+10`, editing the copy to `+20` leaves the original `+10`, `Duplicar na outra face` selects Face oposta with `+20` while Face principal still has both, the add button opens no `Duplicar` item, six elements disable `Duplicar` and show `Uma face aceita até seis elementos.`, and mirror disables `Duplicar na outra face` with `A face oposta repete a face principal.`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1) before the menu UI.
- Foundational (Phase 2) before every user story.
- US1 before US2 and US3 in the same files (`ElementList.tsx` is shared). Domain tests of US2 and US3 can be written in parallel with US1 after Phase 2.
- Polish after the menu behavior of US3.

### User Story Dependencies

- **US1 (P1)**: domain from Phase 2 and the menu shell. No other story.
- **US2 (P2)**: US1 menu already listing the second command.
- **US3 (P3)**: availability from Phase 2 shown by the US1 menu.

### Parallel Opportunities

- T003, T005 and T007 touch the same test file, so they run in that order, not in parallel.
- T001 can proceed beside T002.
- T009 waits for T008.

### Parallel Example: User Story 1

```text
T001 context-menu.tsx
T002 token-design.ts
then T003 elements.test.ts
then T004 ElementList.tsx and MakerScreen.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 and Phase 2.
2. T003 and T004.
3. Stop and check a same-face duplicate of "+10".

### Incremental Delivery

1. Same-face duplicate selected beside the original.
2. Other-face duplicate and the editor follows it.
3. Mirror and the six-element refusal, then the Playwright flow.

### Task Counts

- Setup: 1
- Foundational: 1
- US1: 2
- US2: 2
- US3: 2
- Polish: 1
- Total: 9
