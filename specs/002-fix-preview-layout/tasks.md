---
description: "Task list for the preview and layout fix"
---

# Tasks: Corrigir pré-visualização e layout do criador

**Input**: Design documents from `/specs/002-fix-preview-layout/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/preview-layout.md, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para a malha e Playwright para a janela. Escrever o teste da história antes da implementação correspondente e vê-lo falhar.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contrato: `specs/002-fix-preview-layout/contracts/preview-layout.md`

## Phase 1: Setup

**Purpose**: Preparar o alias que o shadcn/ui exige, sem mudar a peça ainda.

- [X] T001 Add `"baseUrl": "."` and `"paths": { "@/*": ["./src/*"] }` to `tsconfig.json`, and resolve `@` to `/src` in `vite.config.ts`

---

## Phase 2: Foundational

**Purpose**: A geração deixa de derrubar a peça inteira quando o detalhe está vazio. Bloqueia as histórias da malha.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Stop building the detail with `Manifold.cube([0, 0, 0])` or a contour-less `CrossSection` in `src/geometry/token-solids.ts`. When there is no detail, return the body mesh plus an empty `BufferGeometry` for the detail. The body stays required whenever body extrusion succeeds.

**Checkpoint**: A geração de um corpo sem detalhe resolve, em vez de rejeitar a peça.

---

## Phase 3: User Story 1 - Ver o texto na peça (Priority: P1) 🎯 MVP

**Goal**: O rótulo digitado, inclusive "+50", aparece na face.

**Independent Test**: Círculo de 32 mm, anel ligado, texto "+50". A face mostra "+50". "A1" substitui esse texto. Campo vazio tira as letras e mantém o corpo.

### Tests for User Story 1 ⚠️

- [X] T003 [P] [US1] Write `tests/geometry/text-visibility.test.ts` for a 32 mm circle with the ring on: label "+50" must increase the detail's projected face area over the same design with an empty label; "A1" must differ from "+50"; an empty label must not add face detail beyond the ring. The label stays within 8 characters of the already accepted set `A–Z`, `a–z`, `0–9`, space, `+`, `−`, `!`, `?`.

### Implementation for User Story 1

- [X] T004 [US1] Build closed text contours with `Font.generateShapes` in `src/geometry/content-shapes.ts` and union them into the detail with an even-odd `CrossSection`, separate from the ring band, in `src/geometry/token-solids.ts`
- [X] T005 [US1] Keep that text solid present for `raised`, `flush`, and `engraved` in `src/geometry/token-solids.ts`

**Checkpoint**: "+50" é visível na face com o anel ligado. A história pode ser demonstrada sozinha.

---

## Phase 4: User Story 2 - Manter a peça ao tirar o anel (Priority: P1)

**Goal**: Desligar o anel remove só a faixa.

**Independent Test**: Com "+50" visível, desmarcar Incluir anel. O disco e o texto ficam. Marcar de novo traz a faixa de volta.

### Tests for User Story 2 ⚠️

- [X] T006 [P] [US2] Write `tests/geometry/ring-toggle.test.ts`: with the ring disabled, the body triangle count stays above zero, the detail still contains "+50", and turning the ring back on restores the band without dropping the text. An empty label and a disabled ring still return a body.

### Implementation for User Story 2

- [X] T007 [US2] Skip the ring band when `ring.enabled` is false in `src/geometry/token-solids.ts`, without throwing and without removing body or text
- [X] T008 [US2] On a failed rebuild, keep the last successful meshes and show the Portuguese error in `src/maker/MakerScreen.tsx` and `src/maker/preview/TokenPreview.tsx` instead of clearing the scene

**Checkpoint**: Ligar e desligar o anel não apaga a peça.

---

## Phase 5: User Story 3 - Caber na janela sem rolar a página (Priority: P2)

**Goal**: A página não rola. Só a coluna de parâmetros rola. A pré-visualização fica fixa.

**Independent Test**: Em 1280×800 a página não tem barra de rolagem. Rolar a coluna esquerda não move a peça nem o download.

### Tests for User Story 3 ⚠️

- [X] T009 [P] [US3] Write `tests/e2e/layout.spec.ts` at 1280×800 asserting `document.documentElement.scrollHeight` is no greater than the viewport, scrolling the parameter column does not move the preview, and below 1024 px the parameters sit above the preview while only that list scrolls

### Implementation for User Story 3

- [X] T010 [US3] Make `src/maker/MakerScreen.tsx` a `100dvh` frame with `overflow-hidden` on the page, `overflow-y-auto` only on the parameter column, and the preview plus download bar fixed beside it. Below 1024 px, stack the parameter list above the preview and keep the page itself from scrolling.

**Checkpoint**: A peça permanece na janela enquanto os parâmetros rolam.

---

## Phase 6: User Story 4 - Aparência moderna dos controles (Priority: P3)

**Goal**: Botões, campos, seletores e o interruptor passam a ser shadcn/ui, no tema escuro, com a opção ativa óbvia.

**Independent Test**: Percorrer formato, texto, medidas, anel, estilo e cores. Os controles são do shadcn, os rótulos em português continuam legíveis e a opção selecionada se destaca.

### Implementation for User Story 4

- [X] T011 [US4] Run `npx shadcn@latest init` for the existing Vite React Tailwind CSS 4 app and add button, input, select, switch, and label into `src/components/ui`. Add `src/lib/utils.ts`. Remove the previous component kit from `src/index.css` and `package.json`.
- [X] T012 [US4] Replace the controls in `src/maker/controls/ShapeControls.tsx`, `TextControls.tsx`, `MeasureControls.tsx`, `RingControls.tsx`, `FeatureControls.tsx`, `ColorControls.tsx`, `IconControls.tsx`, `SvgControls.tsx`, `QrControls.tsx`, and the mode buttons in `src/maker/MakerScreen.tsx` with those shadcn components. Keep Portuguese labels. Make the active format, content mode, and feature style distinct from the inactive ones.

**Checkpoint**: A tela usa uma única linguagem visual e as histórias anteriores continuam válidas.

---

## Phase 7: Polish

**Purpose**: Fechar os quatro cenários do quickstart.

- [X] T013 Walk the four scenarios in `specs/002-fix-preview-layout/quickstart.md` and fix any miss in the owning file under `src/geometry/` or `src/maker/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: começa agora
- **Foundational (Phase 2)**: depende do Setup e bloqueia as histórias
- **User Stories**: US1, depois US2, porque as duas editam `src/geometry/token-solids.ts`. US3 pode começar depois do Foundational, em paralelo com a malha, porque mexe só em `src/maker/MakerScreen.tsx` e no teste de janela. US4 depende do alias do Setup e deve esperar US3 para não reescrever o layout duas vezes.
- **Polish**: depois das histórias que forem entregues

### User Story Dependencies

- **User Story 1 (P1)**: primeiro incremento visível. É o MVP.
- **User Story 2 (P1)**: depende da união de texto da US1 para provar que o texto sobrevive sem anel.
- **User Story 3 (P2)**: não depende da malha. Pode ser feita em paralelo com US1 se ninguém mais editar `MakerScreen.tsx`.
- **User Story 4 (P3)**: depende de T001 e, na prática, de T010, porque troca as classes do layout.

### Within Each User Story

- O teste fica vermelho antes da correção
- Contornos do texto antes da união com o anel
- Malha estável antes de mexer na cena quando o arquivo é o mesmo

### Parallel Opportunities

- T003 pode ser escrito enquanto T002 ainda não foi ligado ao teste
- T006 usa outro arquivo de teste e pode ser escrito junto de T003
- T009 mexe só em `tests/e2e/layout.spec.ts` e pode ser escrito junto dos testes de malha
- T011 e T004 não compartilham arquivo, mas T012 deve esperar T010

---

## Parallel Example: User Story 1

```bash
Task: "T003 tests/geometry/text-visibility.test.ts"
Task: "T006 tests/geometry/ring-toggle.test.ts"
Task: "T009 tests/e2e/layout.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 e Phase 2
2. Completar T003 a T005
3. Parar e olhar um círculo com "+50"
4. Só então tirar o anel, prender o layout e trocar os controles

### Incremental Delivery

1. Texto visível na face
2. Anel opcional sem apagar a peça
3. Página sem rolagem
4. Controles shadcn no tema escuro
5. Quickstart dos quatro cenários

### Parallel Team Strategy

Uma pessoa fica em `src/geometry/token-solids.ts` (US1 e US2, em série). Outra pode escrever os testes e o layout em `src/maker/MakerScreen.tsx` enquanto a malha não chega nesse arquivo. A troca para shadcn espera as duas.

---

## Notes

- [P] marca arquivos diferentes, sem dependência incompleta
- US1 e US2 são as duas prioridades P1. US1 é o MVP porque, sem texto, o anel sozinho não identifica a ficha
- Não alterar o conteúdo do STL e do 3MF além de passar a incluir o texto que faltava
- Commit after each task or logical group
