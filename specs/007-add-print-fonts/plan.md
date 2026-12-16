# Implementation Plan: Mais fontes para impressão

**Branch**: `007-add-print-fonts` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-add-print-fonts/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

A lista fixa passa de 6 para 14 fontes. As oito novas são arquivos TTF estáticos, com licença livre, já medidos para relevo a 6 mm de altura da letra H. Cada item da lista mostra o nome e a amostra "Aa1". Além da lista, o designer busca uma família publicada no Google Fonts, escolhe peso e itálico, e o texto da ficha usa o TTF dessa variante. Se o traço ou o vão dessa família, no tamanho atual do elemento, ficar abaixo do mínimo, a tela avisa e o download continua. A letra anterior permanece quando a busca ou o carregamento falha.

## Technical Context

**Language/Version**: TypeScript, Vite, React e Tailwind CSS 4 já instalados

**Primary Dependencies**: `opentype.js`, já usado para extrair o contorno. Nenhuma biblioteca nova. O índice e os TTF dinâmicos vêm de `api.fontsource.org` e `cdn.jsdelivr.net`, que republicam as famílias `type: "google"` com CORS liberado. O JSON de `fonts.google.com/metadata/fonts` responde `Cross-Origin-Resource-Policy: same-site` e o navegador não deixa a página lê-lo.

**Storage**: N/A. A fonte escolhida fica na memória da aba, no elemento de texto. O catálogo e os TTF baixados ficam em cache dessa aba.

**Testing**: Vitest para o catálogo fixo, a métrica de traço, a busca e o contorno remoto com `fetch` simulado. Playwright para a amostra da lista, a busca, a falha de rede e o aviso de traço fino.

**Target Platform**: Navegador de desktop com WebGL, a mesma tela local. A lista fixa funciona sem rede. A busca precisa de rede.

**Performance Goals**: Trocar uma fonte da lista reconstrói a peça no ritmo atual. A busca filtra o índice já carregado, sem um pedido por tecla. O TTF de uma variante é pedido uma vez e reutilizado.

**Constraints**: As seis fontes atuais conservam nome, ordem e desenho. As oito novas, a 6 mm de altura da letra H, ficam com o percentil 20 do traço medial em pelo menos 0,4 mm e, quando há furo, vão de pelo menos 0,5 mm. Na Estêncil, cada ilha tem pelo menos 0,8 mm nos dois lados. Família remota abaixo desses valores gera aviso e não bloqueia exportação. Caractere ausente usa o contorno da Sans suave só nesse caractere.

**Scale/Scope**: Oito arquivos de fonte, um campo de busca, até 20 resultados, um seletor de estilo. Sem envio de arquivo do computador e sem fonte em ícone, código ou desenho.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua o modelo não preenchido. Não há princípio ratificado, então não há portão a violar.

Revisão depois do desenho (fase 1): o modelo acrescenta `remoteFont` opcional ao texto. Os contratos descrevem a lista, a métrica e o catálogo remoto. A dependência nova é um serviço de fontes já publicado, não uma biblioteca. O portão continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/007-add-print-fonts/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── font-list-ui.md
│   ├── print-lettering.md
│   └── google-font-catalog.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── assets/fonts/                 # oito TTF e as licenças OFL
├── domain/token-design.ts       # união das 14 fontes e remoteFont opcional
├── geometry/
│   ├── display-fonts.ts         # contorno das fontes de arquivo, mistura com Sans
│   ├── content-shapes.ts        # escolhe a fonte do elemento
│   ├── print-metrics.ts         # traço, vão e ilha
│   └── google-fonts.ts          # índice, busca e download do TTF
└── maker/controls/TextControls.tsx

tests/
├── geometry/print-fonts.test.ts
├── geometry/google-fonts.test.ts
├── geometry/remote-text.test.ts
└── e2e/print-fonts.spec.ts
```

**Structure Decision**: O app permanece um só. `contentContours` continua a entrada da geometria. Fonte da lista usa o TTF local. `remoteFont` presente usa o TTF baixado e cai para a Sans suave só no caractere que faltar. A métrica lê os mesmos contornos, em milímetros.

## Complexity Tracking

Nenhuma violação. A constituição não impõe portão adicional.
