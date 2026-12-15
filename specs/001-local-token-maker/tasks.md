---
description: "Task list for the local board-game token maker"
---

# Tasks: Criador local de componentes de jogo

**Input**: Design documents from `/specs/001-local-token-maker/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Incluídos. `plan.md` e `quickstart.md` exigem Vitest e Playwright. Escrever o teste da história antes da implementação correspondente e vê-lo falhar.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Aplicação única na raiz: `src/`, `tests/`
- Contratos: `specs/001-local-token-maker/contracts/maker-ui.md` e `contracts/exports.md`
- Modelo: `specs/001-local-token-maker/data-model.md`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Projeto Vite vazio, com as pastas do plano e os testes capazes de rodar.

- [X] T001 Create the plan directories `src/maker/controls/`, `src/maker/preview/`, `src/domain/`, `src/geometry/`, `src/export/`, `src/assets/fonts/`, `src/assets/bambu-project-template/`, `tests/domain/`, `tests/geometry/`, `tests/export/`, and `tests/e2e/`
- [X] T002 Initialize a Vite + React + TypeScript app at the repository root with strict `tsconfig.json` and `package.json` scripts `dev`, `test` (Vitest), and `test:e2e` (Playwright)
- [X] T003 [P] Add runtime dependencies `three`, `manifold-3d`, and `qrcode`, plus dev dependencies `vitest`, `@playwright/test`, and the TypeScript types those packages need, in `package.json`
- [X] T004 [P] Configure Vitest in `vite.config.ts` and Playwright in `playwright.config.ts` so `npm test` and `npm run test:e2e` execute against the local app

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, catálogo, validação compartilhada e o casco da tela. Nenhuma história começa antes disto.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Define `TokenDesign`, `Ring`, `Content` (`text`, `icon`, `qr`, `svg`), QR payloads, `QrPreflight`, and `ExportResult` in `src/domain/token-design.ts` with the initial design: shape `square`, `sizeMm` 32, `thicknessMm` 3, text `+10` font `sans`, ring enabled with `widthMm` 1.9, `insetMm` 0, `contentPaddingMm` 4, `featureStyle` `raised`, `detailHeightMm` 0.8, base Dark Gray `#545454`, detail Gold `#E4BD68`
- [X] T006 [P] Encode the 30-color catalog in `src/domain/filament-catalog.ts` in the order and hex values listed in `data-model.md`, from Jade White `#FFFFFF` through Indigo Purple `#482960`
- [X] T007 Implement `src/domain/validate.ts` so out-of-range numbers do not replace the last valid value, text accepts at most 8 characters from `A–Z`, `a–z`, `0–9`, space, `+`, `−`, `!`, `?`, `sizeMm` stays within 18 to 80 in steps of 1, and `thicknessMm` stays within 1.6 to 8 in steps of 0.2
- [X] T008 [P] Add `src/geometry/manifold.ts` that initializes the installed `manifold-3d` WASM module, exposes `add` and `subtract`, and calls `delete()` on every `Manifold` it creates
- [X] T009 [P] Add a browser download helper in `src/export/download.ts` that saves a `Blob` under a given filename and never uploads it
- [X] T010 Add failing-then-passing tests for the initial design, the 30 catalog entries, and the numeric and text rules in `tests/domain/token-design.test.ts`
- [X] T011 Mount a Portuguese shell with no network calls in `src/main.tsx` and `src/maker/MakerScreen.tsx`, rendering the initial design from `src/domain/token-design.ts` and the regions named in `specs/001-local-token-maker/contracts/maker-ui.md`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Criar uma ficha e baixar o modelo sólido (Priority: P1) 🎯 MVP

**Goal**: Escolher formato, texto, tamanho e espessura, ver a peça em 3D e baixar um STL de um sólido só.

**Independent Test**: A peça inicial é um quadrado de 32 mm por 3 mm com texto `+10` em relevo. Trocar para hexágono, texto `+5` e 25 mm, girar a pré-visualização e baixar um STL cuja caixa é 25 × 25 × 3,8 mm.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T012 [P] [US1] Write geometry tests in `tests/geometry/text-token.test.ts` for the default 32 × 32 × 3.8 mm solid, a 25 mm hexagon labeled `+5`, rejection of accented text, and a single closed volume
- [X] T013 [P] [US1] Write the browser flow in `tests/e2e/text-token.spec.ts`: open the maker, switch to hexagon, set text `+5` and size 25, and download an STL

### Implementation for User Story 1

- [X] T014 [P] [US1] Add an OFL sans typeface JSON under `src/assets/fonts/` for `FontLoader`, with the license notice beside the file
- [X] T015 [P] [US1] Build circle, triangle, square, pentagon, hexagon, heptagon, and octagon profiles in millimeters in `src/geometry/profiles.ts`
- [X] T016 [US1] Build smooth-sans text with `FontLoader` and `TextGeometry`, and dot-matrix text as filled circles, in `src/geometry/content-shapes.ts` (depends on T014, T015)
- [X] T017 [US1] Extrude the default raised token, including the default ring, into base and detail solids and their union in `src/geometry/token-solids.ts`
- [X] T018 [US1] Write binary STL export with `STLExporter.parse(mesh, { binary: true })` in `src/export/stl.ts`, bottom face at Z = 0, dimensions matching the preview
- [X] T019 [US1] Render the solid in `src/maker/preview/TokenPreview.tsx` with `OrbitControls` (drag rotates, scroll zooms) and a `width × depth × height` readout in millimeters
- [X] T020 [P] [US1] Add shape, text, and measure controls in `src/maker/controls/ShapeControls.tsx`, `src/maker/controls/TextControls.tsx`, and `src/maker/controls/MeasureControls.tsx`, enforcing the charset and the 18–80 mm / 1.6–8 mm limits from T007
- [X] T021 [US1] Wire format, text, size, thickness, preview, and the STL button in `src/maker/MakerScreen.tsx` so a valid text token downloads without a network request

**Checkpoint**: User Story 1 is a usable maker for labeled tokens and can be demoed alone

---

## Phase 4: User Story 2 - Controlar acabamento, anel e cores (Priority: P2)

**Goal**: Anel editável, relevo, nivelado e baixo-relevo, e as duas cores do catálogo na pré-visualização.

**Independent Test**: Desligar e religar o anel, comparar os três estilos, trocar base e detalhe, e ver a altura anunciada crescer só no relevo.

### Tests for User Story 2 ⚠️

- [X] T022 [P] [US2] Write `tests/geometry/finish.test.ts` for ring on/off, ring width minimum 0.6 mm, content padding measured from the outer edge, detail heights 0.6, 0.8, and 1.2 mm, and total height equal to thickness except when `featureStyle` is `raised`

### Implementation for User Story 2

- [X] T023 [US2] Apply editable ring width, inset, and content padding in `src/geometry/token-solids.ts` so the ring and the content stay inside the face
- [X] T024 [US2] Implement `flush` (detail inset level with the face) and `engraved` (detail cut into the face) in `src/geometry/token-solids.ts`, keeping base and detail free of overlapping volume
- [X] T025 [P] [US2] Add `src/maker/controls/RingControls.tsx`, `src/maker/controls/FeatureControls.tsx`, and `src/maker/controls/ColorControls.tsx` with the 30-color catalog, sample, name, and hex
- [X] T026 [US2] Connect ring, feature style, detail height, and the two filament colors in `src/maker/MakerScreen.tsx` and color the meshes in `src/maker/preview/TokenPreview.tsx`

**Checkpoint**: User Stories 1 and 2 both work. A text token can be finished and recolored without QR, icons, or 3MF.

---

## Phase 5: User Story 3 - Usar ícone, emoji ou desenho próprio (Priority: P3)

**Goal**: Trocar o texto por um dos seis ícones, um emoji ou um SVG preenchido.

**Independent Test**: Cada ícone aparece na face. Um emoji único vira geometria. Um SVG inválido fecha a exportação e explica o motivo.

### Tests for User Story 3 ⚠️

- [X] T027 [P] [US3] Write `tests/geometry/symbol-content.test.ts` covering the six icons, one valid emoji, rejection of an empty or multi-emoji value, a filled SVG under 64 shapes, and rejection of files over 200 KB, non-SVG input, unfilled text or strokes, and more than 64 shapes

### Implementation for User Story 3

- [X] T028 [P] [US3] Embed star, heart, shield, bolt, skull, and check as filled SVG in `src/geometry/icons.ts`
- [X] T029 [P] [US3] Bundle OFL Noto Emoji under `src/assets/fonts/` and rasterize one grapheme into filled rectangles in `src/geometry/emoji.ts`
- [X] T030 [P] [US3] Sanitize uploaded SVG in `src/geometry/svg-sanitize.ts`: at most 200 KB, at most 64 filled shapes, root element `svg`, text and strokes rejected until converted to fills, processing stays local
- [X] T031 [US3] Dispatch icon, emoji, and sanitized SVG into shapes in `src/geometry/content-shapes.ts`
- [X] T032 [P] [US3] Add `src/maker/controls/IconControls.tsx` and `src/maker/controls/SvgControls.tsx` with the emoji error on the field and the file label from `contracts/maker-ui.md`
- [X] T033 [US3] Switch content mode in `src/maker/MakerScreen.tsx` and keep STL export disabled while emoji conversion fails or the SVG is invalid

**Checkpoint**: Text, icon, emoji, and SVG tokens export to STL. QR and 3MF are still absent.

---

## Phase 6: User Story 4 - Imprimir um token com código legível (Priority: P4)

**Goal**: QR de link, Wi-Fi ou contato, com verificação que bloqueia exportação ruim e libera SVG e PNG quando passa.

**Independent Test**: Um link com relevo e contraste suficiente baixa STL, SVG e PNG. Módulo abaixo de 1,26 mm, contraste abaixo de 4,5, detalhe mais claro que a base, baixo-relevo ou carga inválida não baixam nada.

### Tests for User Story 4 ⚠️

- [X] T034 [P] [US4] Write `tests/domain/qr-preflight.test.ts` for error correction M, payloads over 512 characters, `http`/`https` links with schemeless URLs treated as `https://`, Wi-Fi password required unless `security` is `nopass`, hidden networks, vCard 3.0 requiring a name plus phone, email, or website, module size below 1.26 mm, contrast below 4.5, detail not darker than the base, `engraved` blocked, 2-module quiet zone as a caution that still exports, and `minimumSizeMm` apply only when that size is at most 80

### Implementation for User Story 4

- [X] T035 [US4] Implement payload encoding and `QrPreflight` in `src/domain/qr-preflight.ts`, including `WIFI:T:{security};S:{ssid};P:{password};H:{true|false};;` with `\ ; , : "` escaped
- [X] T036 [US4] Extrude dark QR modules as rectangles, preserving the selected 4-module or 2-module quiet zone and the optional 12-character caption, in `src/geometry/content-shapes.ts`
- [X] T037 [P] [US4] Render the flat QR as SVG via `QRCode.toString` and as PNG via the library data URL, in the selected base and detail colors, in `src/export/qr-flat.ts`
- [X] T038 [US4] Build link, Wi-Fi, and contact fields, the quiet-zone select, the preflight panel, and the apply-minimum-size action in `src/maker/controls/QrControls.tsx`, including the notice that Wi-Fi credentials stay in the browser
- [X] T039 [US4] Enable STL, SVG, and PNG from `src/maker/MakerScreen.tsx` only when `QrPreflight.canExport` is true

**Checkpoint**: QR tokens export to STL and to flat SVG/PNG. The multicolor 3MF button is still absent.

---

## Phase 7: User Story 5 - Baixar a peça em duas cores (Priority: P5)

**Goal**: Um 3MF que o Bambu Studio abre com a base no filamento 1 e o detalhe no filamento 2.

**Independent Test**: Base Black `#000000` e detalhe Gold `#E4BD68` baixam um 3MF. No Studio, os dois filamentos já estão atribuídos, a peça está na mesa e Z = 0 é a face de baixo.

### Tests for User Story 5 ⚠️

- [X] T040 [P] [US5] Write `tests/export/bambu-3mf.test.ts` asserting the ZIP contains `3D/3dmodel.model` and the two metadata files, extruder 1 is the base, extruder 2 is the detail, `filament_colour` matches the chosen hex exactly, coordinates use 5 decimal places, and export is refused when QR preflight, emoji, or SVG blocks it

### Implementation for User Story 5

- [X] T041 [US5] Place a blank two-filament PLA project exported from Bambu Studio under `src/assets/bambu-project-template/` and record the Studio version plus the export steps in `src/assets/bambu-project-template/CAPTURE.txt`
- [X] T042 [US5] Build the two-color project in `src/export/bambu-3mf.ts` from that template, replacing colors and the two non-overlapping solids, identifying the package as `BambuStudio-`, and placing the token on the bed rather than only at the origin
- [X] T043 [US5] Add the 3MF button to `src/maker/MakerScreen.tsx`, disabled under the same gates as STL, and on geometry failure show the retry-or-simplify message from `contracts/exports.md` with no partial file

**Checkpoint**: All five stories work. STL and 3MF come from the same preview.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Nomes de arquivo, sessão e a passagem do quickstart.

- [X] T044 [P] Name downloads from content kind and visible label, with non-alphanumeric characters turned into separators, in `src/export/filenames.ts`, and use it from `src/export/stl.ts`, `src/export/bambu-3mf.ts`, and `src/export/qr-flat.ts`
- [X] T045 [P] Assert in `tests/e2e/session.spec.ts` that reload restores the initial design and that the page issues no request carrying the design, Wi-Fi password, or contact
- [X] T046 Show OFL attribution for the bundled sans and Noto Emoji fonts in `src/maker/MakerScreen.tsx`
- [X] T047 Walk the six scenarios in `specs/001-local-token-maker/quickstart.md` and fix any failure in the source file that owns that behavior

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: depende do Setup e bloqueia todas as histórias
- **User Stories (Phase 3+)**: dependem do Foundational. A ordem de valor é P1 → P2 → P3 → P4 → P5
- **Polish (Phase 8)**: depende das histórias que se quer entregar

### User Story Dependencies

- **User Story 1 (P1)**: só depende do Foundational. É o MVP
- **User Story 2 (P2)**: depende da malha e da tela da US1, porque edita o mesmo sólido e a mesma pré-visualização
- **User Story 3 (P3)**: depende dos contornos da US1 e do estilo da US2 para extrudar ícone, emoji e SVG no estilo escolhido
- **User Story 4 (P4)**: depende da US2 para o bloqueio de baixo-relevo e das cores usadas no contraste
- **User Story 5 (P5)**: depende dos dois sólidos produzidos da US1 à US4. Não tem tela própria além do botão 3MF

### Within Each User Story

- O teste da história fica vermelho antes da implementação
- Perfis e conteúdos antes dos sólidos
- Sólidos antes do exportador
- Controles e tela por último, ligando o que já exporta

### Parallel Opportunities

- T003 e T004 podem correr juntos depois que T002 existir
- T005, T006, T008 e T009 podem correr juntos no início do Foundational
- T012 e T013 juntos; T014 e T015 juntos
- T022 pode ser escrito enquanto T025 cria os controles em outros arquivos
- T028, T029, T030 e T032 podem correr juntos
- T034 pode ser escrito enquanto T037 cria o exportador plano em outro arquivo
- T040 pode ser escrito enquanto T041 guarda o molde do Studio
- T044 e T045 podem correr juntos no polish

---

## Parallel Example: User Story 1

```bash
# Testes da história, juntos e antes da implementação:
Task: "T012 tests/geometry/text-token.test.ts"
Task: "T013 tests/e2e/text-token.spec.ts"

# Arquivos que não se cruzam:
Task: "T014 src/assets/fonts/ OFL sans typeface"
Task: "T015 src/geometry/profiles.ts"
Task: "T020 src/maker/controls/ShapeControls.tsx TextControls.tsx MeasureControls.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 e Phase 2
2. Completar Phase 3 (T012–T021)
3. Parar e validar o cenário 1 de `quickstart.md`
4. Só então seguir para anel, cores e os outros conteúdos

### Incremental Delivery

1. Setup + Foundational
2. US1: ficha com texto e STL
3. US2: anel, relevo e cores
4. US3: ícone, emoji e SVG
5. US4: QR com verificação e arquivos planos
6. US5: 3MF de duas cores no Bambu Studio
7. Polish: nomes, sessão e quickstart completo

### Parallel Team Strategy

Depois do Foundational, a US1 precisa ficar pronta antes das outras, porque todas editam a mesma peça. A partir daí, US3 (ícones e SVG) e os testes de US4 podem avançar em paralelo com o acabamento da US2, desde que não editem `src/geometry/token-solids.ts` ao mesmo tempo.

---

## Notes

- [P] tasks = different files, no dependencies
- [US1]–[US5] mapeiam as cinco histórias de `spec.md`
- Cada história continua demonstrável sem as seguintes, com o limite de que US2–US5 reutilizam a peça da US1
- Não copiar pacotes do site de referência para `src/` ou `src/assets/`
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
