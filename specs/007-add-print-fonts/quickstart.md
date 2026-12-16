# Quickstart: Mais fontes para impressão

## Pré-requisitos

Dependências já instaladas (`npm install`). Nenhuma biblioteca nova.

## Testes automáticos

```sh
npm test
npm run test:e2e
```

O que precisa passar:

- `tests/geometry/print-fonts.test.ts`: as oito fontes novas desenham o conjunto garantido, ficam distintas entre si e das fontes de arquivo já existentes, e cumprem traço, vão e ilha de [print-lettering.md](contracts/print-lettering.md).
- `tests/geometry/google-fonts.test.ts`: busca com as regras de [google-font-catalog.md](contracts/google-font-catalog.md), sem rede.
- `tests/geometry/remote-text.test.ts`: `remoteFont` muda o contorno, caractere ausente cai na Sans suave, e o aviso não bloqueia o sólido.
- `tests/e2e/print-fonts.spec.ts`: a lista mostra "Sans pesada" com amostra `Aa1`; a busca simulada aplica uma família; a falha simulada mantém o "+10"; o aviso aparece sem desligar o STL.

## Conferência manual

1. `npm run dev` e abrir a ficha inicial.
2. Trocar "+10" para cada fonte nova e girar a pré-visualização.
3. Com rede, buscar "Oswald", escolher Bold e ver a letra mudar.
4. Buscar "zzzzzz" e confirmar que a letra não muda.
5. Desligar a rede, buscar de novo e ler "A fonte não pôde ser obtida."
6. Baixar o STL com a família escolhida. O arquivo abre no fatiador.
