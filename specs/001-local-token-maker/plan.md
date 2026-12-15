# Implementation Plan: Criador local de componentes de jogo

**Branch**: `001-local-token-maker` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-local-token-maker/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Ferramenta local, numa aba do navegador, para desenhar fichas, moedas e tokens de jogo e baixar STL ou 3MF de duas cores. A peça é um par de sólidos (base e detalhe) em milímetros: formatos de 3 a 8 lados e círculo, texto, ícone, emoji, SVG ou QR, anel e três estilos de relevo. Three.js mostra a peça e grava o STL. `manifold-3d` faz a união do STL e a separação sem sobreposição do 3MF. O 3MF é um projeto do Bambu Studio com dois extrusores e as cores do catálogo de 30 filamentos. Nada é enviado para fora do computador, e o código do site de referência não entra no repositório.

## Technical Context

**Language/Version**: TypeScript, Vite e React nas versões estáveis no momento da implementação

**Primary Dependencies**: `three` (cena, `OrbitControls`, `SVGLoader`, `FontLoader`, `TextGeometry`, `STLExporter`), `manifold-3d` (união e subtração), `qrcode` (símbolo com correção M, SVG e PNG)

**Storage**: N/A. Estado só na memória da aba. Fontes OFL e o molde de projeto 3MF ficam em arquivos estáticos do próprio app.

**Testing**: Vitest para regras, pré-voo do QR e malha. Playwright para a tela do criador.

**Target Platform**: Navegador de desktop com WebGL, servido localmente. Sem backend.

**Performance Goals**: A pré-visualização de uma peça responde ao giro sem travar o controle. Uma exportação de uma peça termina em poucos segundos num laptop atual. O fluxo da spec (ajustar e baixar) cabe em menos de 3 minutos.

**Constraints**: Sem rede durante o desenho e a exportação. Senha de Wi-Fi e contato só entram no QR local. STL é um volume fechado. 3MF abre no Bambu Studio com dois filamentos já atribuídos. Limites numéricos e de QR são os de `data-model.md`. Não copiar os pacotes do site de referência.

**Scale/Scope**: Uma pessoa, uma peça por vez, uma tela. Sete formatos, quatro conteúdos, três estilos, 30 cores, quatro tipos de download.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` ainda é o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): os artefatos descrevem uma página local, contratos de tela e de arquivo, e um modelo em memória. Nada acrescenta serviço, conta ou cópia do site de referência. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/001-local-token-maker/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── maker-ui.md
│   └── exports.md
└── tasks.md              # /speckit-tasks, não criado aqui
```

### Source Code (repository root)

```text
src/
├── main.tsx
├── maker/
│   ├── MakerScreen.tsx
│   ├── controls/
│   └── preview/
│       └── TokenPreview.tsx
├── domain/
│   ├── token-design.ts
│   ├── filament-catalog.ts
│   ├── validate.ts
│   └── qr-preflight.ts
├── geometry/
│   ├── profiles.ts
│   ├── content-shapes.ts
│   └── token-solids.ts
├── export/
│   ├── stl.ts
│   ├── bambu-3mf.ts
│   └── qr-flat.ts
└── assets/
    ├── fonts/
    └── bambu-project-template/

tests/
├── domain/
├── geometry/
├── export/
└── e2e/
```

**Structure Decision**: Um único app Vite na raiz. `domain` guarda o desenho e as regras testáveis sem WebGL. `geometry` produz os dois sólidos. `export` só serializa. `maker` é a tela do contrato. O molde do Bambu Studio fica em `src/assets` e não é buscado na rede.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
