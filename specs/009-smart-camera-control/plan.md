# Implementation Plan: Controle inteligente da câmera

**Branch**: `009-smart-camera-control` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-smart-camera-control/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Separar o ciclo de vida da câmera/`OrbitControls` da atualização das malhas na pré-visualização 3D. Resetar a vista padrão (principal em +Z, oposta em −Z) só quando a face em edição efetiva muda; ao alterar espessura, conteúdo, cores ou outros parâmetros, preservar o ângulo e a distância que o designer deixou.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `three` ^0.187 (`PerspectiveCamera`, `OrbitControls`). Nenhuma biblioteca nova.

**Storage**: N/A. O ponto de vista vive só na sessão do preview (refs Three.js); sem persistência entre reloads.

**Testing**: Vitest para a pose padrão por face. Playwright para preservar ângulo após parâmetro e reset ao trocar Face principal / Face oposta.

**Target Platform**: Navegador desktop, mesma tela local do maker.

**Performance Goals**: Troca de parâmetro não remonta WebGL só por causa da câmera; o redesenho das malhas continua no ritmo atual.

**Constraints**: Reset intencional apenas na mudança efetiva de `viewFace` e na montagem inicial. Clicar no seletor já ativo não reseta. Espelho força vista da face principal.

**Scale/Scope**: Um helper de pose, refatoração de `TokenPreview`, prop `viewFace` a partir de `MakerScreen`. Sem botão “resetar câmera” e sem memória entre visitas.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): entidades de vista são conceitos de UI/sessão, não do `TokenDesign`. Contratos cobrem pose e política de reset. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/009-smart-camera-control/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── camera-pose.md
│   └── preview-camera-policy.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── maker/
│   ├── MakerScreen.tsx
│   └── preview/
│       ├── TokenPreview.tsx
│       └── camera-pose.ts
└── domain/token-design.ts   # FaceSide / editingFaceSide already exist

tests/
├── maker/camera-pose.test.ts
└── e2e/smart-camera.spec.ts
```

**Structure Decision**: App único. A pose padrão fica em `camera-pose.ts` (testável sem WebGL). `TokenPreview` mantém cena/câmera/controles estáveis e só reaplica a pose quando `viewFace` muda. `MakerScreen` passa a face em edição efetiva já usada para os controles.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
