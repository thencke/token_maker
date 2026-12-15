# Implementation Plan: Personalização das duas faces da ficha

**Branch**: `003-dual-side-customization` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-dual-side-customization/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

A ficha passa a ter face principal e face oposta, cada uma com conteúdo, anel e estilo. O modo espelho copia a principal na oposta e esconde os controles da segunda. Formato, tamanho, espessura e as duas cores continuam da peça. A geometria atual ganha a face de baixo, espelhada em X para leitura por fora, e sobe o sólido até Z = 0. Uma parede de 0,4 mm impede que os bolsos internos se encontrem, inclusive na espessura mínima. STL e 3MF seguem uma peça e duas cores.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `three`, `manifold-3d`, `qrcode` e os controles shadcn já usados na tela. Nenhuma dependência nova.

**Storage**: N/A. O desenho continua só na memória da aba.

**Testing**: Vitest para altura, espelho, bolso, verificação por face e malha. Playwright para o interruptor, o seletor de face e o bloqueio nomeado.

**Target Platform**: Navegador de desktop com WebGL, a mesma tela local

**Performance Goals**: Editar uma face reconstrói a peça sem travar o giro. A exportação de uma ficha com as duas faces termina em poucos segundos num laptop atual. O fluxo da spec, texto de um lado e código do outro, cabe em menos de 4 minutos.

**Constraints**: Sem rede, sem conta e sem terceira cor. A ficha inicial, com a face oposta lisa e o espelho desligado, conserva a altura de 3,8 mm e o relevo só na principal. Base e detalhe não se sobrepõem. O menor Z do arquivo é 0. Texto e código da face oposta são legíveis olhando essa face por fora.

**Scale/Scope**: Uma pessoa, uma peça, duas faces, uma tela. Quatro tipos de conteúdo por face, três estilos, um modo espelho.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo, os contratos e o quickstart descrevem a mesma página local e os mesmos dois materiais. A segunda face é estado em memória e geometria no sólido já exportado. Nada acrescenta serviço, conta ou cópia do site de referência. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/003-dual-side-customization/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── dual-face-ui.md
│   └── two-face-geometry.md
└── tasks.md              # /speckit-tasks, não criado aqui
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts       # FaceDesign, mirror, altura anunciada, bolso
│   ├── validate.ts           # medidas da peça e anel das duas faces
│   └── qr-preflight.ts       # verificação de uma face
├── geometry/
│   ├── content-shapes.ts     # contornos de uma face
│   └── token-solids.ts       # duas faces, espelho em X, deslocamento em Z
├── export/
│   ├── filenames.ts          # face no nome do SVG e do PNG
│   └── qr-flat.ts            # referência plana de uma face
└── maker/
    ├── MakerScreen.tsx       # face ativa, espelho, bloqueio e downloads
    └── controls/
        └── FaceControls.tsx  # interruptor e seletor

tests/
├── domain/                   # altura, espelho, bolso, pré-voo por face
├── geometry/                 # Z, leitura em X, parede entre bolsos
└── e2e/                      # seletor, espelho e alerta da face
```

**Structure Decision**: O app permanece um só. O desenho de cada face fica em `src/domain/token-design.ts`, ao lado das regras puras de altura e de bolso. `token-solids.ts` consome as duas faces resolvidas. A tela ganha `FaceControls` e liga os controles que já existem à face ativa. Os testes da ficha de uma face passam a construir `principal` com os valores que hoje estão na raiz de `TokenDesign`.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
