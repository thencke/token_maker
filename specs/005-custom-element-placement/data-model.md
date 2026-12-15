# Data model: Posicionamento personalizado dos elementos da ficha

Estado em memória da aba. Formato, medidas, espessura, cores e espelho continuam os de `specs/004-independent-dimensions/data-model.md`.

## FaceElement

| Campo | Tipo | Inicial na face principal | Regras |
| --- | --- | --- | --- |
| id | string | `element-1` | Único dentro da face. Novo id vem de `crypto.randomUUID()` |
| content | Content | texto `+10`, fonte `sans` | Os quatro tipos atuais. Texto vazio não gera contorno |
| contentPaddingMm | number | 4 | O mesmo intervalo de hoje, por elemento. Edição inválida conserva o valor anterior |
| offsetXmm | number | 0 | Milímetros a partir do centro, direita positiva, no olhar de fora |
| offsetYmm | number | 0 | Milímetros a partir do centro, cima positiva, no olhar de fora |

## FaceDesign

| Campo | Tipo | Regras |
| --- | --- | --- |
| elements | FaceElement[] | 0 a 6. O último é o de cima na vista de cima. A face oposta inicial é `[]` |
| activeElementId | string ou null | Id de um elemento da lista, ou null se a lista está vazia |
| ring | Ring | `enabled`, `widthMm`, `insetMm`. Sem `contentPaddingMm` |
| featureStyle | FeatureStyle | Vale para o anel e para todos os elementos da face |
| detailHeightMm | DetailHeight | Uma vez só, também onde os elementos se cruzam |

`content` deixa de existir em `FaceDesign`.

## Anel e afastamento

Para a face de largura `W` e altura `H`:

```text
half = min(W, H) / 2
minimumPadding = ring.enabled ? ring.insetMm + ring.widthMm : 0.4
maximumPadding = half - 0.3
```

Um afastamento é válido quando `minimumPadding <= contentPaddingMm < maximumPadding`, com a mesma tolerância de hoje. A área de geração do elemento continua:

```text
usableWidth = max(0.6, W - 2 * contentPaddingMm)
usableHeight = max(0.6, H - 2 * contentPaddingMm)
```

Mudar anel para um recuo ou uma largura que deixe algum afastamento abaixo de `minimumPadding` não altera o anel. Encolher a face aperta cada afastamento que passou de `maximumPadding` e depois limita os deslocamentos.

## Posição

O contorno do elemento nasce centrado. A posição confirmada translada esse contorno por `(offsetXmm, offsetYmm)`. Na face oposta, a malha aplica em seguida o espelhamento em X já usado para a leitura.

Cabe no contorno quando cada ponto transladado está dentro de `profilePoints`, a pelo menos 0,05 mm da borda por estar no interior estrito com essa folga. Se o centro já sai, os dois deslocamentos ficam 0 e o elemento fica travado. Senão, o deslocamento guardado é o maior passo, na reta até o centro, em que ainda cabe.

## Código

A verificação de cada elemento código usa o `contentPaddingMm` desse elemento, o estilo da face e as cores da peça. O módulo não muda por causa de `offsetXmm` ou `offsetYmm`. Cada código exportável tem o próprio SVG e o próprio PNG.

## Transições

```text
abrir a ferramenta
  -> principal: um elemento "+10" no centro, afastamento 4
  -> oposta: nenhum elemento

adicionar elemento
  -> lista com no máximo 6
  -> novo texto vazio, centrado, afastamento padrão limitado à face
  -> activeElementId aponta para o novo
  -> o sétimo é recusado

remover o elemento ativo
  -> os outros conservam ordem, afastamento e deslocamento
  -> a seleção vai para o anterior na lista, ou null

confirmar a janela
  -> grava offsetXmm e offsetYmm das faces ajustadas
  -> a pré-visualização tridimensional reconstrói

cancelar a janela
  -> o desenho confirmado permanece

ligar espelho
  -> a face oposta vira cópia da principal, incluindo a lista e os deslocamentos

desligar espelho
  -> a cópia permanece
  -> a próxima edição da oposta não altera a principal

recarregar a página
  -> volta o desenho inicial
```
