# Quickstart: Redimensionar os elementos da ficha

Contratos: [resize-ui.md](contracts/resize-ui.md), [resized-geometry.md](contracts/resized-geometry.md). Estado: [data-model.md](data-model.md).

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

## Cenário 1 — Tamanho atual preservado

1. Abrir Reposicionar e não arrastar alça.
2. Esperado: o "+10" tem o mesmo tamanho de hoje.
3. Confirmar sem gesto. A peça não muda de tamanho.

## Cenário 2 — Alça lateral

1. Selecionar o "+10".
2. Arrastar a alça direita para a esquerda.
3. Esperado: a largura diminui, a altura fica, o lado esquerdo não anda.
4. Cancelar. O tamanho volta.
5. Repetir, confirmar. A pré-visualização e o STL mostram o texto mais estreito, inteiro na face.

## Cenário 3 — Canto

1. Arrastar a alça do canto superior direito para fora e para cima.
2. Esperado: largura e altura crescem no mesmo gesto. O canto inferior esquerdo fica parado. A alça para no contorno.

## Cenário 4 — Afastamento

1. Confirmar um tamanho diferente nas duas direções.
2. Mudar o afastamento desse elemento.
3. Esperado: o tamanho volta a ser o uniforme daquele afastamento.

## Cenário 5 — Duas faces e espelho

1. Com o espelho desligado, encolher só a face oposta. A principal conserva o tamanho.
2. Ligar o espelho, arrastar uma alça e confirmar.
3. Esperado: os dois lados ficam com a mesma largura e a mesma altura, com o texto legível por fora.

## Cenário 6 — Código

1. Colocar um código e encolher até o módulo ficar pequeno demais.
2. Esperado: o download fica bloqueado e a mensagem cita a face e o número do elemento.
