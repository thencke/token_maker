# Implementation Plan: Tamanho fixo da fonte de texto

**Branch**: `011-text-font-size` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-text-font-size/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Substituir o dimensionamento adaptativo da letra (caixa útil × `growToFit`) por um campo explícito `fontSizeMm` em cada elemento de texto; pré-visualização e export usam essa altura de maiúscula. Elementos de texto deixam de ter alças de redimensionamento e ficam só com reposicionamento; ícone/QR/SVG inalterados.

## Technical Context

**Language/Version**: TypeScript, Vite, React 19 e Tailwind CSS 4 já instalados

**Primary Dependencies**: `opentype.js` para contornos; React state em `MakerScreen`; UI existente (`Label`, inputs). Sem biblioteca nova.

**Storage**: Campo entra no `TokenDesign` já persistido em presets (`localStorage`); parse legado defaulta `fontSizeMm = 6` e normaliza `scale` de texto para `1`.

**Testing**: Vitest para clamp, parse/migração e altura de maiúscula nos contornos; build `tsc` + Vite. Playwright opcional no polish (campo + ausência de handles).

**Target Platform**: Navegador desktop, mesma tela local do maker.

**Project Type**: Single-page web app (Vite + React) na raiz do repositório.

**Performance Goals**: Regenerar contornos de texto ao mudar `fontSizeMm` no mesmo orçamento atual de troca de fonte/label (< ~200 ms tipográfico em peça típica).

**Constraints**: Faixa 2–20 mm; default 6 mm; texto sem resize por alças; sem adaptação à caixa; espelho via pipeline atual.

**Scale/Scope**: Um campo novo no domínio + geometria + dois pontos de UI (`TextControls`, `PlacementDialog`); até 6 elementos/face.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): `fontSizeMm` no domínio de texto; contratos de campo, geometria e placement; migração de preset documentada. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/011-text-font-size/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── text-font-size-field.md
│   ├── text-font-size-geometry.md
│   └── text-placement-no-resize.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts       # TextContent.fontSizeMm, clamp/default constants, factories
│   └── preset-parse.ts       # migrate missing fontSizeMm; text scale → 1
├── geometry/
│   ├── display-fonts.ts      # fixed-size contours; no growToFit for text size
│   ├── content-shapes.ts     # pass fontSizeMm; dots sample from typographic size
│   ├── placement.ts          # load contours (unchanged call sites; content carries size)
│   └── token-solids.ts       # same contentContours path
└── maker/
    ├── MakerScreen.tsx       # stop passing box as typographic driver for TextControls metrics
    └── controls/
        ├── TextControls.tsx  # font size field; print warning uses fixed-size contours
        └── PlacementDialog.tsx # hide resize handles for text

tests/
├── domain/
│   └── text-font-size.test.ts    # clamp + parse migration
└── geometry/
    └── text-font-size-contours.test.ts  # capital height ≈ fontSizeMm
```

**Structure Decision**: App único. Domínio tipográfico em `token-design` + parse; geometria em `display-fonts`/`content-shapes`; UX nos controles já existentes. Sem novos pacotes.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
