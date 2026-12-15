# Data model: Redimensionar os elementos da ficha

Estado em memória da aba. Lugar, lista e afastamento continuam os de `specs/005-custom-element-placement/data-model.md`.

## FaceElement

| Campo | Tipo | Inicial | Regras |
| --- | --- | --- | --- |
| scaleX | number | 1 | Multiplica a largura do desenho já gerado pelo afastamento. Lado resultante pelo menos 1 mm |
| scaleY | number | 1 | Multiplica a altura do mesmo desenho. Lado resultante pelo menos 1 mm |

Os demais campos não mudam. Escala 1 nas duas direções é o tamanho do afastamento.

## Caixa

O contorno natural é o de hoje: caixa do afastamento, centrado na origem.

```text
largura = (maxX - minX) * scaleX
altura = (maxY - minY) * scaleY
esquerda = offsetXmm + minX * scaleX
direita = offsetXmm + maxX * scaleX
baixo = offsetYmm + minY * scaleY
cima = offsetYmm + maxY * scaleY
```

A alça move só as bordas do seu lado. O deslocamento é recalculado para a borda oposta permanecer no mesmo número.

## Código

```text
ladoEncaixado = min(larguraÚtil, alturaÚtil) * fatorDaLegenda
módulo = min(ladoEncaixado * scaleX, ladoEncaixado * scaleY) / extensão
```

Com `scaleX` e `scaleY` em 1, o módulo é o atual. Abaixo de 1,26 mm o elemento continua bloqueado.

## Transições

```text
abrir a ferramenta
  -> scaleX 1, scaleY 1

arrastar alça e confirmar
  -> grava scaleX, scaleY e o deslocamento da borda oposta parada

cancelar
  -> escalas e lugar anteriores permanecem

editar afastamento daquele elemento
  -> scaleX 1 e scaleY 1
  -> os outros elementos não mudam

ligar espelho
  -> a face oposta copia as escalas

encolher a face
  -> escala e lugar diminuem até caber, sem lado abaixo de 1 mm

recarregar
  -> escalas 1 de novo
```
