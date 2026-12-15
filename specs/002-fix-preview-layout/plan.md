# Implementation Plan: Corrigir pré-visualização e layout do criador

**Branch**: `002-fix-preview-layout` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-fix-preview-layout/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

O texto digitado, como "+50", volta a fazer parte do sólido de detalhe, e desligar o anel deixa de apagar a peça. A página passa a caber na janela: só a coluna de parâmetros rola, e a pré-visualização fica fixa. Os controles passam a ser os do shadcn/ui, no tema escuro, no app Vite que já existe.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: three e manifold-3d, já usados na peça. shadcn/ui entra com `npx shadcn@latest init` e os componentes button, input, select, switch e label. Alias `@/*` para `src/*`.

**Storage**: N/A

**Testing**: Vitest para a malha com e sem texto e com o anel desligado. Playwright em 1280×800 para a página sem rolagem e para o anel.

**Target Platform**: Navegador de desktop, a mesma tela local

**Performance Goals**: A troca de texto ou do anel atualiza a peça sem deixar a cena vazia no meio do caminho.

**Constraints**: Não mudar o contrato de STL e 3MF. Não apagar o último modelo válido quando a geração falha. Página sem rolagem em 1280×800.

**Scale/Scope**: Uma tela. Quatro correções: texto, anel, layout, controles.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há portão ratificado.

Revisão depois do desenho: a correção fica na geometria já existente, no estado da pré-visualização e nos controles. Não acrescenta serviço nem conta. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/002-fix-preview-layout/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── preview-layout.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── components/ui/          # button, input, select, switch, label
├── lib/utils.ts
├── geometry/
│   ├── content-shapes.ts   # contornos do texto
│   └── token-solids.ts     # união do detalhe e anel opcional
├── maker/
│   ├── MakerScreen.tsx     # altura da janela e rolagem
│   ├── controls/
│   └── preview/TokenPreview.tsx
└── index.css               # variáveis do tema, sem o kit anterior
```

**Structure Decision**: O app permanece um só. O shadcn entra em `src/components/ui`. A geometria corrigida continua em `src/geometry`. O layout é responsabilidade de `MakerScreen.tsx`.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
