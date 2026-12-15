# Implementation Plan: Posicionamento personalizado dos elementos da ficha

**Branch**: `005-custom-element-placement` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-custom-element-placement/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Cada face deixa de ter um único `content` e passa a ter até seis elementos. Cada elemento guarda o próprio conteúdo, o próprio afastamento e o deslocamento em milímetros a partir do centro da face. O padrão continua `0, 0`. Uma janela vista de cima arrasta um rascunho; a pré-visualização tridimensional e os arquivos só mudam ao confirmar. O arraste para quando o contorno do elemento encostaria no contorno externo. Com o espelho ligado, o mesmo deslocamento vale para o elemento correspondente da outra face.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `three` e `manifold-3d`, já usados na peça. Nenhuma dependência nova. A janela usa os botões e campos já existentes.

**Storage**: N/A. Elementos e posições continuam só na memória da aba.

**Testing**: Vitest para a lista, o limite do contorno, o espelho e a união de dois elementos. Playwright para abrir a janela, confirmar um arraste e adicionar um segundo elemento.

**Target Platform**: Navegador de desktop com WebGL, a mesma tela local

**Performance Goals**: Arrastar na vista de cima não reconstrói o sólido. Confirmar reconstrói a peça no mesmo ritmo de hoje, também com seis elementos.

**Constraints**: Um elemento centralizado reproduz a marcação atual. Ícone, código e desenho permanecem inteiros dentro do contorno externo. Texto que já sai da borda no centro fica sem deslocamento. O afastamento de cada elemento obedece aos limites que hoje valem para o afastamento único. Anel, estilo e altura de detalhe continuam da face. Máximo de seis elementos.

**Scale/Scope**: Uma peça, duas faces, até seis elementos por face. Sem rotação, sem posição digitada e sem biblioteca nova.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo troca um conteúdo por uma lista, e os contratos descrevem a mesma página local e os mesmos arquivos. A janela só guarda deslocamento. Nada acrescenta serviço, conta ou biblioteca. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/005-custom-element-placement/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── placement-ui.md
│   └── placed-geometry.md
└── tasks.md              # /speckit-tasks, não criado aqui
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts       # FaceElement no lugar de content; até 6
│   ├── validate.ts           # afastamento por elemento; anel continua da face
│   └── qr-preflight.ts       # módulo pelo afastamento daquele elemento
├── geometry/
│   ├── placement.ts          # ponto no contorno e deslocamento limitado
│   ├── token-solids.ts       # um contorno por elemento, depois a união da face
│   └── content-shapes.ts     # continua centrando cada elemento na origem
├── export/
│   ├── filenames.ts          # referência plana identifica face e elemento
│   └── qr-flat.ts            # SVG e PNG de um elemento código
└── maker/
    ├── MakerScreen.tsx       # lista, seleção, confirmar posição
    ├── controls/RingControls.tsx
    ├── controls/ElementList.tsx
    └── controls/PlacementDialog.tsx

tests/
├── domain/
├── geometry/
└── e2e/
```

**Structure Decision**: O app permanece um só. `FaceDesign.content` sai. `Ring.contentPaddingMm` sai e o afastamento mora em cada `FaceElement`. A vista de cima lê os mesmos contornos de `contentContours` e só os translada. O sólido une esses contornos com o anel na altura de detalhe da face.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
