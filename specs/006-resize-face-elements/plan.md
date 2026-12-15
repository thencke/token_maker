# Implementation Plan: Redimensionar os elementos da ficha

**Branch**: `006-resize-face-elements` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-resize-face-elements/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Cada elemento ganha `scaleX` e `scaleY`, ambos começando em 1. O desenho continua nascendo da caixa do afastamento e depois é esticado por essas escalas em volta do próprio centro. Na janela de posicionamento, o elemento selecionado mostra uma moldura com oito alças. As laterais mudam uma escala e o lado oposto fica parado. As de canto mudam as duas, sem travar a proporção. Confirmar grava escala e lugar. O sólido só muda depois disso. Editar o afastamento devolve as duas escalas a 1.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `three` e `manifold-3d`, já usados na peça. Nenhuma dependência nova.

**Storage**: N/A. Escalas continuam só na memória da aba.

**Testing**: Vitest para a escala, o lado oposto parado, o mínimo de 1 mm e o módulo do código. Playwright para arrastar uma alça, cancelar e confirmar.

**Target Platform**: Navegador de desktop com WebGL, a mesma tela local

**Performance Goals**: Arrastar uma alça não reconstrói o sólido. Confirmar reconstrói no mesmo ritmo de hoje.

**Constraints**: Escala 1 reproduz o tamanho do afastamento. Cada lado alterado fica com pelo menos 1 mm. O elemento permanece inteiro no contorno externo. O canto oposto não anda. O espelho copia as duas escalas. O módulo do código usa o tamanho depois da escala.

**Scale/Scope**: Uma janela já existente, até seis elementos, oito alças. Sem rotação, sem trava de proporção e sem campo numérico novo.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo acrescenta duas escalas ao elemento, e os contratos descrevem a mesma janela local. Nada acrescenta serviço, conta ou biblioteca. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/006-resize-face-elements/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── resize-ui.md
│   └── resized-geometry.md
└── tasks.md              # /speckit-tasks, não criado aqui
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts       # scaleX e scaleY, padrão 1
│   └── qr-preflight.ts       # módulo depois da escala
├── geometry/
│   ├── placement.ts          # escala, alça e lado oposto parado
│   └── token-solids.ts       # aplica a escala antes do deslocamento
└── maker/
    ├── controls/PlacementDialog.tsx
    └── controls/ElementList.tsx

tests/
├── geometry/resize.test.ts
├── domain/qr-scale.test.ts
└── e2e/resize.spec.ts
```

**Structure Decision**: O app permanece um só. `contentContours` continua gerando o desenho na caixa do afastamento, centrado. `scaleContours` estica esse resultado. A janela desenha a moldura por cima do elemento selecionado. O afastamento, ao ser editado, zera as escalas daquele elemento.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
