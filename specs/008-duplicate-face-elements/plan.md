# Implementation Plan: Duplicar elementos da ficha

**Branch**: `008-duplicate-face-elements` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-duplicate-face-elements/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

O controle numerado de cada elemento abre um menu de contexto com Duplicar e Duplicar na outra face. Duplicar insere, logo depois do original, um elemento novo com o mesmo conteúdo, fonte, afastamento, lugar e escala, e o seleciona. Duplicar na outra face acrescenta essa cópia ao fim da outra face, passa a edição para lá e não altera anel nem estilo. Com o espelho ligado, a segunda ação fica indisponível e a primeira continua copiando a lista inteira para a face oposta. Nenhuma face passa de seis elementos.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `@base-ui/react` 1.9, já usado pelos controles. O menu usa `ContextMenu` desse pacote. Nenhuma biblioteca nova.

**Storage**: N/A. A cópia vive na memória da aba, no mesmo `TokenDesign` da sessão.

**Testing**: Vitest para a cópia, a independência, o teto de seis e o espelho. Playwright para o menu no controle numerado, a cópia na mesma face e a cópia na face oposta.

**Target Platform**: Navegador de desktop, a mesma tela local. O menu abre com o botão direito ou toque longo no controle do elemento, e pelo teclado quando o foco está nesse controle.

**Performance Goals**: Duplicar atualiza a peça no mesmo ritmo de adicionar um elemento. Não há pedido de rede.

**Constraints**: No máximo seis elementos por face. A cópia não compartilha objeto de conteúdo com o original. Anel, estilo e altura de detalhe não mudam. Com `mirror` verdadeiro, duplicar para a outra face não altera o desenho. O afastamento copiado para a outra face sobe até o mínimo do anel dessa face quando o valor original ficaria abaixo dele, para a peça continuar válida.

**Scale/Scope**: Dois comandos num menu, uma função de domínio e o encaixe na lista de elementos. Sem duplicar a face inteira, sem seleção múltipla e sem desfazer.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo não cria entidade nova. A cópia é outro `FaceElement` com `id` novo e `content` clonado. Os contratos cobrem a função de domínio e o menu. A dependência é o `ContextMenu` já instalado. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/008-duplicate-face-elements/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── duplicate-element.md
│   └── element-context-menu.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── components/ui/context-menu.tsx
├── domain/token-design.ts
└── maker/
    ├── MakerScreen.tsx
    └── controls/ElementList.tsx

tests/
├── domain/elements.test.ts
└── e2e/duplicate-element.spec.ts
```

**Structure Decision**: O app permanece um só. A regra de copiar, recusar e espelhar fica em `token-design.ts`, para o teste de domínio não depender da tela. `ElementList` só abre o menu e chama essa regra. `fitDesign`, que já roda a cada mudança, continua trazendo lugar e escala para dentro do contorno.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
