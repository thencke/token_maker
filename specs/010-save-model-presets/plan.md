# Implementation Plan: Presets salvos do modelo

**Branch**: `010-save-model-presets` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-save-model-presets/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Persistir configurações nomeadas de `TokenDesign` no `localStorage` do navegador, com seletor para carregar, ação de salvar (nome novo ou overwrite), botão de novo modelo padrão e diálogos salvar/descartar/cancelar ao criar novo ou trocar de preset com alterações pendentes. O ângulo da câmera fica fora do preset.

## Technical Context

**Language/Version**: TypeScript, Vite, React 19 e Tailwind CSS 4 já instalados

**Primary Dependencies**: React state em `MakerScreen`; UI com Select/Button/Input existentes (`@base-ui/react` / shadcn). Sem biblioteca nova de persistência.

**Storage**: `localStorage` na origem da app. Um documento versionado com lista de presets (`displayName`, `savedAt`, `design`). Sem servidor.

**Testing**: Vitest para normalização de nome, equality/dirty, parse/validação e round-trip de storage (com mock de `localStorage`). Playwright para salvar → reload → seletor, novo modelo e overwrite.

**Target Platform**: Navegador desktop, mesma tela local do maker.

**Project Type**: Single-page web app (Vite + React) na raiz do repositório.

**Performance Goals**: Listar e salvar presets em <100 ms para peças típicas; SVG grandes podem aproximar o limite de quota — falha deve ser explícita (FR-013).

**Constraints**: Nomes únicos após trim e comparação case-insensitive. Câmera fora do snapshot. Sem auto-save do rascunho ao fechar a aba. Sem sync entre dispositivos.

**Scale/Scope**: Dezenas de presets por navegador; UI no header do maker (seletor + Salvar + Novo + indicador dirty).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): entidades de preset são domínio + storage; contratos cobrem storage schema, dirty/session e diálogos. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/010-save-model-presets/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── preset-storage.md
│   ├── preset-session.md
│   └── preset-dialogs.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts          # createDefaultTokenDesign()
│   ├── design-equality.ts       # clone + structural equality for dirty
│   ├── preset-parse.ts          # validate/parse TokenDesign from JSON
│   └── preset-storage.ts        # localStorage CRUD + name normalize
├── maker/
│   ├── MakerScreen.tsx          # session: activePresetId, savedSnapshot, wire UI
│   └── controls/
│       ├── PresetControls.tsx   # selector, Save, New, dirty badge, delete
│       ├── SavePresetDialog.tsx
│       └── UnsavedChangesDialog.tsx
└── components/ui/               # reuse select, button, input; dialogs follow PlacementDialog pattern

tests/
├── domain/
│   ├── design-equality.test.ts
│   ├── preset-parse.test.ts
│   └── preset-storage.test.ts
└── e2e/
    └── model-presets.spec.ts
```

**Structure Decision**: App único. Persistência e equality ficam em `src/domain/` (testáveis sem React). Diálogos e barra de presets em `src/maker/controls/`. `MakerScreen` orquestra sessão e aplica `design` após load/new.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
