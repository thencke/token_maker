---
description: "Task list for print fonts and dynamic Google Fonts"
---

# Tasks: Mais fontes para impressão

**Input**: Design documents from `/specs/007-add-print-fonts/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest para a letra e a busca, e Playwright para a lista, a falha e o aviso. Escrever o teste da história antes da implementação correspondente.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- App único na raiz: `src/`, `tests/`
- Contratos: `specs/007-add-print-fonts/contracts/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Trazer os oito arquivos estáticos e as licenças para o app.

- [X] T001 Add unmodified OFL files to `src/assets/fonts/` and one notice line each in `src/assets/fonts/NOTICE.txt`: `ArchivoBlack-Regular.ttf`, `BarlowCondensed-Bold.ttf`, `SpaceMono-Bold.ttf`, `ZillaSlab-Bold.ttf`, `UnifrakturCook-Bold.ttf`, `SairaStencilOne-Regular.ttf`, `PressStart2P-Regular.ttf`, `Audiowide-Regular.ttf`, each with its `OFL.txt`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: A união de fontes e o carregamento dos arquivos. Bloqueia todas as histórias.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Extend `textFonts` in `src/domain/token-design.ts` in this order after the six current ids: `heavy-sans`, `condensed`, `monospace`, `slab`, `gothic`, `stencil`, `block`, `futuristic`. Add optional `remoteFont` on `TextContent` with `id` and `family` non-empty strings, `style` of `normal` or `italic`, and integer `weight` from 1 to 1000. `createFaceElement` and the initial `+10` stay `{ kind: 'text', font: 'sans' }` without `remoteFont`

- [X] T003 Register the eight files in `src/geometry/display-fonts.ts` with the same byte loading used by Lobster. `DisplayFont` includes the eight new ids. Exhaustive switches stay exhaustive

**Checkpoint**: Cada id novo abre um TTF. Elementos antigos continuam só com `font`.

---

## Phase 3: User Story 1 - Escolher um estilo novo de letra (Priority: P1) 🎯 MVP

**Goal**: A lista mostra 14 fontes, com amostra `Aa1`, e a peça usa a fonte escolhida.

**Independent Test**: Na ficha inicial, escolher Sans pesada muda o sólido de "+10". As seis primeiras opções conservam os rótulos e a ordem atuais.

### Tests for User Story 1

- [X] T004 [P] [US1] Write `tests/geometry/print-fonts.test.ts`: for each new id, `displayContours` of the guaranteed set (A–Z, a–z, digits, space, `+−=/#.,!?:` and `áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ`) returns contours; aspect ratios of `Ação +10` to two decimals differ across the eight new ids and `lobster`, `luckiest-guy`, `margarine`, `uncial-antiqua`, `sans`; `buildToken` with `heavy-sans` on `+10` keeps a detail above the token thickness

### Implementation for User Story 1

- [X] T005 [US1] In `src/geometry/content-shapes.ts`, route the eight new ids through `displayContours`. The `textContours` switch stays exhaustive
- [X] T006 [US1] In `src/maker/controls/TextControls.tsx` and `src/index.css`, show the 14 labels in `TextFont` order. Each item includes `[data-font-sample]` with text `Aa1`: `@font-face` for file fonts, an SVG of circles for `dots`. Choosing a list font sets `font` and removes `remoteFont`

**Checkpoint**: Trocar a fonte da lista muda a pré-visualização. `remoteFont` não fica preso.

---

## Phase 4: User Story 2 - Ler a letra depois de impressa (Priority: P2)

**Goal**: As oito fontes passam na métrica de traço, vão e ilha a 6 mm.

**Independent Test**: `measurePrint` em H, A, O e 8, com a caixa de H a 6 mm, devolve traço ≥ 0,4 mm. Estêncil devolve ilha ≥ 0,8 mm.

### Tests for User Story 2

- [X] T007 [P] [US2] Extend `tests/geometry/print-fonts.test.ts`: at 6 mm H-box height, every new font has `strokeMm` ≥ 0.4; when `counterMm` is present it is ≥ 0.5; `stencil` glyphs `A` and `O` have `islandMm` ≥ 0.8. A synthetic bar 0.2 mm wide has `strokeMm` < 0.4

### Implementation for User Story 2

- [X] T008 [US2] Add `measurePrint` in `src/geometry/print-metrics.ts` using the rules in `specs/007-add-print-fonts/contracts/print-lettering.md`: 16 px/mm, chamfer distance, medial pixels of at least 2 px, 20th percentile stroke, smallest hole diameter, smallest 4-connected island side

**Checkpoint**: As oito fontes cumprem o aceite. A matriz de pontos não entra na comparação de retângulo.

---

## Phase 5: User Story 4 - Buscar uma fonte no Google Fonts (Priority: P2)

**Goal**: A busca escolhe família e estilo, o sólido usa o TTF, e a falha conserva a letra.

**Independent Test**: Catálogo simulado com "Oswald" e "Old Standard TT". A consulta "os" devolve Oswald primeiro, no máximo 20. "o" devolve vazio. TTF simulado vira contorno. Falha de `fetch` não altera o elemento.

### Tests for User Story 4

- [X] T009 [P] [US4] Write `tests/geometry/google-fonts.test.ts`: `searchFamilies` returns `[]` when the trimmed query length is under 2; names starting with the query come before names that only contain it; order inside a group uses `pt` `localeCompare`; the result length is at most 20; the catalog parser keeps only `type: "google"`; default style is `normal` and weight `400` when both exist, otherwise the first published style and weight `400` or the first weight
- [X] T010 [P] [US4] Write `tests/geometry/remote-text.test.ts`: a `remoteFont` whose fetch returns `ArchivoBlack-Regular.ttf` draws a different aspect from `sans` for `Ação +10`; a font missing `ã` still draws that character from Sans; `measurePrint` below 0.4 mm produces a warning string `Face principal, elemento 1` and `buildToken` still returns a solid

### Implementation for User Story 4

- [X] T011 [US4] Add `src/geometry/google-fonts.ts` with `loadGoogleCatalog`, `searchFamilies`, `defaultGoogleStyle`, and `loadGoogleFont` against `https://api.fontsource.org/v1/fonts` and `https://api.fontsource.org/v1/fonts/{id}`. Use `variants[weight][style].latin.url.ttf`, else the first subset `url.ttf`. Cache by `id`, `style`, and `weight`. Reject invalid JSON and failed responses
- [X] T012 [US4] In `src/geometry/display-fonts.ts` and `src/geometry/content-shapes.ts`, draw `remoteFont` with per-character fallback to Sans suave. Wrapping, padding, scale, and mirror stay as they are
- [X] T013 [US4] In `src/maker/controls/TextControls.tsx` and `src/maker/MakerScreen.tsx`, add `#google-font-query`, `#google-font-results` options with `data-family-id` and `[data-font-sample]`, and `#google-font-style` values `{style}-{weight}` labeled Regular, Bold, Regular itálico, or the number plus "itálico". Success stores `remoteFont`. Failure sets `[data-font-error]` to "A fonte não pôde ser obtida." and leaves the element unchanged. `[data-print-warning]` names `Face principal` or `Face oposta` and the 1-based element when the remote letter is thin. STL stays available

**Checkpoint**: Busca simulada aplica a família. Rede ausente não apaga o texto.

---

## Phase 6: User Story 3 - Usar a fonte em cada texto e em cada face (Priority: P3)

**Goal**: Cada texto guarda a própria fonte. O espelho copia. A face oposta, com o espelho desligado, não mexe na principal.

**Independent Test**: Dois textos, um `gothic` e um `monospace`. Espelho desligado: a face oposta recebe `remoteFont` sem mudar a principal. Espelho ligado: a oposta repete a fonte da principal.

### Tests for User Story 3

- [X] T014 [P] [US3] Write `tests/domain/font-faces.test.ts`: two elements on the principal face keep `gothic` and `monospace`; with mirror off, setting `remoteFont` on the opposite face leaves the principal fonts; `setMirror(design, true)` copies `remoteFont` onto the opposite face

### Implementation for User Story 3

- [X] T015 [US3] Keep `remoteFont` on the content object through `setMirror`, `withSoleElement`, and element edits in `src/domain/token-design.ts` and `src/maker/MakerScreen.tsx`. Do not clear it when padding, offset, or scale changes

**Checkpoint**: Fonte é do elemento, não da ficha. O espelho replica família e estilo.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Provar a tela e a suíte.

- [X] T016 [P] Add `tests/e2e/print-fonts.spec.ts`: the font list shows Sans pesada with sample `Aa1`; a mocked catalog search for Oswald applies the family and keeps STL enabled; a failed catalog request shows "A fonte não pôde ser obtida." and leaves `+10` in place; a mocked thin TTF on an 18 mm face shows `[data-print-warning]`
- [X] T017 Run `npm test` and `npm run test:e2e` from `package.json` and fix failures in the files above

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1) → Foundational (Phase 2) → User Stories (Phase 3, 4, 5, 6) → Polish
- US2 depends on the contours from US1
- US4 depends on `remoteFont` from Phase 2 and on `measurePrint` from US2
- US3 depends on `remoteFont` updates from US4

### User Story Dependencies

- **US1 (P1)**: after Foundational. MVP
- **US2 (P2)**: after US1 contours
- **US4 (P2)**: after US2 metrics
- **US3 (P3)**: after US4 stores `remoteFont`

### Parallel Opportunities

- T004 can be written before T005 and T006
- T007 can be written before T008
- T009 and T010 can be written together
- T014 can be written before T015
- T016 can be written while T015 lands, and runs after the UI exists

---

## Parallel Example: User Story 4

```bash
# Tests together:
# tests/geometry/google-fonts.test.ts
# tests/geometry/remote-text.test.ts

# Then, in order:
# src/geometry/google-fonts.ts
# src/geometry/display-fonts.ts
# src/maker/controls/TextControls.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3
3. Stop and check Sans pesada on the initial `+10`

### Incremental Delivery

1. Foundation: eight files and the extended union
2. User Story 1: list, sample, solid
3. User Story 2: print metrics
4. User Story 4: search, remote TTF, warning
5. User Story 3: per element and mirror

### Task counts

- Setup: 1
- Foundational: 2
- User Story 1: 3
- User Story 2: 2
- User Story 4: 5
- User Story 3: 2
- Polish: 2
- Total: 17
