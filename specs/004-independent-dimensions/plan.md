# Implementation Plan: Largura e altura independentes da face

**Branch**: `004-independent-dimensions` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-independent-dimensions/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

A face deixa de ter um `sizeMm` só. Largura e altura vão de 18 mm a 250 mm e começam em 32 mm. O círculo vira oval e o quadrado vira retângulo quando as medidas diferem. Os outros contornos se esticam para a mesma caixa. Anel, texto e código passam a usar o retângulo útil. O 3MF centra a peça numa mesa de 250 mm para uma face no tamanho máximo continuar na placa.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `three` e `manifold-3d`, já usados na peça. Nenhuma dependência nova.

**Storage**: N/A. O desenho continua só na memória da aba.

**Testing**: Vitest para contorno, anel, texto, código e a caixa do sólido. Playwright para os dois campos e para um valor acima de 250 mm.

**Target Platform**: Navegador de desktop com WebGL, a mesma tela local

**Performance Goals**: Mudar a largura ou a altura reconstrói a peça sem travar o giro. Uma face de 250 mm ainda exporta em poucos segundos num laptop atual.

**Constraints**: Espessura permanece de 1,6 mm a 8 mm. Medidas iguais a 32 mm reproduzem a face simétrica atual. Texto pode passar da borda. Código bloqueia quando o módulo não cabe na largura útil ou na altura útil. O 3MF de uma face de 250 mm fica entre 0 e 250 mm em X e Y.

**Scale/Scope**: Uma peça, duas medidas de face, sete contornos já existentes. Sem formato novo na lista.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo troca uma medida por duas, e os contratos descrevem a mesma página local e os mesmos arquivos. A mesa de 250 mm só corrige o deslocamento do 3MF para a peça caber na placa. Nada acrescenta serviço, conta ou biblioteca. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/004-independent-dimensions/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── face-size-ui.md
│   └── face-outline.md
└── tasks.md              # /speckit-tasks, não criado aqui
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── token-design.ts       # widthMm e heightMm no lugar de sizeMm
│   ├── validate.ts           # 18 a 250 em cada eixo; anel no eixo menor
│   └── qr-preflight.ts       # módulo no retângulo útil; sugestão por eixo
├── geometry/
│   ├── profiles.ts           # elipse e escala separada em X e Y
│   ├── token-solids.ts       # anel encolhido por eixo; caixa do conteúdo
│   └── display-fonts.ts      # quebra pela largura útil
├── export/
│   └── bambu-3mf.ts          # centro da mesa de 250 mm
└── maker/
    ├── MakerScreen.tsx
    ├── controls/MeasureControls.tsx
    ├── controls/QrControls.tsx
    └── preview/TokenPreview.tsx

tests/
├── domain/
├── geometry/
├── export/
└── e2e/
```

**Structure Decision**: O app permanece um só. `profilePoints` passa a receber as duas medidas. O anel e o código deixam de dividir tudo por `sizeMm`. Os testes que montam `sizeMm` passam a informar `widthMm` e `heightMm`. Quando as duas são iguais, a caixa do sólido permanece a dos testes atuais.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
