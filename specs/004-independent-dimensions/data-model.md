# Data model: Largura e altura independentes da face

Estado em memória da aba. O restante do desenho continua o de `specs/003-dual-side-customization/data-model.md`.

## TokenDesign

| Campo | Tipo | Inicial | Regras |
| --- | --- | --- | --- |
| widthMm | number | 32 | 18 a 250, passo 1. Largura da face, compartilhada pelas duas faces |
| heightMm | number | 32 | 18 a 250, passo 1. Altura da face, não a espessura |
| thicknessMm | number | 3 | 1,6 a 8, passo 0,2. Não muda com a face |
| shape | Shape | `square` | Os sete contornos atuais. Quadrado com medidas diferentes é retângulo. Círculo com medidas diferentes é oval |

`sizeMm` deixa de existir. Onde o código ainda precisar de uma medida única para compatibilidade de teste, as duas medidas iguais substituem esse papel.

## Contorno

Gerado por `profilePoints(shape, widthMm, heightMm)`.

- Círculo: elipse de raios `widthMm / 2` e `heightMm / 2`.
- Demais contornos: o polígono atual escalado no X até `widthMm` e no Y até `heightMm`.
- Medidas iguais: a caixa do contorno é quadrada, com o mesmo contorno de hoje.

## Anel

Para um recuo `insetMm` e uma largura de anel `widthMm` do anel:

- Borda externa do anel: face de `(widthMm - 2 * insetMm)` por `(heightMm - 2 * insetMm)`.
- Borda interna: encolhe mais a largura do anel nos dois eixos.
- O anel só é válido quando `insetMm + ringWidth` e o afastamento cabem em `min(widthMm, heightMm) / 2`, com as folgas já usadas hoje.

## Área útil

```text
usableWidth = max(0.6, widthMm - 2 * contentPaddingMm)
usableHeight = max(0.6, heightMm - 2 * contentPaddingMm)
```

O texto quebra pela `usableWidth`. O bloco de texto só cresce se ainda couber em `usableWidth` e `usableHeight`. Caso contrário, permanece e pode passar da borda. Ícone e desenho ocupam essa mesma área.

## Código

O símbolo é quadrado. O lado disponível é `min(usableWidth, usableHeight)`, com a mesma redução de legenda de hoje. O módulo continua tendo mínimo de 1,26 mm.

Para cada eixo cuja área útil é curta, a sugestão é a medida da face que leva esse eixo ao módulo mínimo:

```text
suggested = ceil(1.26 * span / captionScale + 2 * contentPaddingMm)
```

A sugestão só aparece quando `suggested` é no máximo 250. Aplicar grava o valor no eixo correspondente. Os dois eixos podem ter sugestões diferentes ao mesmo tempo.

## Altura total

Inalterada: espessura mais o relevo de cada face em relevo. A legenda passa a ser `widthMm × heightMm × altura total`.

## Transições

```text
abrir a ferramenta
  -> widthMm 32, heightMm 32
  -> face simétrica

alterar só widthMm para um inteiro de 18 a 250
  -> heightMm permanece
  -> contorno ocupa as duas medidas

alterar heightMm da mesma forma
  -> widthMm permanece

valor inválido num eixo
  -> esse eixo fica no último válido

medidas diferentes no quadrado
  -> retângulo

medidas diferentes no círculo
  -> oval

recarregar a página
  -> 32 e 32 de novo
```
