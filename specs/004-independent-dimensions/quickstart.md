# Quickstart: Largura e altura independentes da face

Contratos: [face-size-ui.md](contracts/face-size-ui.md), [face-outline.md](contracts/face-outline.md). Estado: [data-model.md](data-model.md).

## Pré-requisitos

```bash
npm install
npm test
npm run test:e2e
```

Subir a tela:

```bash
npm run dev
```

## Cenário 1 — Face simétrica

1. Abrir a ferramenta e não alterar nada.
2. Esperado: largura 32, altura 32, espessura 3.
3. A legenda mostra 32 × 32 × 3,8 mm no relevo inicial.
4. O quadrado continua quadrado e o círculo, se escolhido, continua redondo.

## Cenário 2 — Retângulo

1. Contorno quadrado. Largura 48. Altura 24.
2. Esperado: retângulo de 48 mm por 24 mm na pré-visualização.
3. A altura total não muda só por causa dessas duas medidas.
4. Baixar o STL. A caixa plana do arquivo é 48 mm por 24 mm.

## Cenário 3 — Oval

1. Contorno circular. Largura 40. Altura 22.
2. Esperado: oval, mais largo que alto.
3. Voltar as duas medidas para 40. O contorno volta a ser um disco.

## Cenário 4 — Outros contornos e anel

1. Largura 50 e altura 30, anel ligado.
2. Percorrer triângulo, pentágono, hexágono, heptágono e octágono.
3. Esperado: cada um ocupa 50 mm por 30 mm e o anel segue a borda por dentro.
4. Digitar 251 na largura. O campo volta ao último valor válido. A altura permanece 30.

## Cenário 5 — Texto e código

1. Retângulo 48 por 32. Texto "Casa grande do vale".
2. Esperado: a frase quebra nos espaços e as linhas não ficam uma sobre a outra.
3. Oval 250 por 18 com um código. Se o módulo não couber na altura útil, a exportação fica bloqueada.
4. Se a sugestão da altura for no máximo 250, o botão aplica só essa altura.

## Fora deste guia

Mudar a faixa da espessura, acrescentar um contorno novo, ou limitar a face de novo a 80 mm.
