# Data Model: Duplicar elementos da ficha

Não há entidade nova. A cópia é outro `FaceElement` dentro da `FaceDesign` que já existe.

## FaceElement

| Campo | Na cópia |
| --- | --- |
| `id` | Novo, `crypto.randomUUID()`, diferente do original |
| `content` | `structuredClone` do original. Inclui `remoteFont` quando o texto o tem |
| `contentPaddingMm` | Igual ao original na mesma face. Na outra face, não fica abaixo do mínimo de `paddingBounds` do anel de destino e fica abaixo do máximo |
| `offsetXmm`, `offsetYmm` | Iguais ao original. `fitDesign` pode trazê-los para dentro depois |
| `scaleX`, `scaleY` | Iguais ao original. `fitDesign` pode reduzi-las para caber, sem ficar abaixo de 1 mm no lado que ainda couber |

`ring`, `featureStyle` e `detailHeightMm` da face de destino não mudam.

## TokenDesign

| Campo | Efeito |
| --- | --- |
| `mirror` | Verdadeiro: `other-face` não altera o desenho. `same-face` grava a lista nova em `principal` e em `opposite`, com `activeFace` `principal` |
| `activeFace` | `same-face` sem espelho: permanece. `other-face`: passa a ser a face de destino |
| `principal` / `opposite` | Só a face de destino ganha o elemento, salvo o espelho, que copia a lista inteira |

## Transições

1. `same-face`, destino com menos de seis: inserir no índice `origem + 1`, `activeElementId` da face passa a ser o id novo.
2. `other-face`, espelho desligado, destino com menos de seis: acrescentar no fim da outra face, selecionar a cópia, `activeFace` no destino. A face de origem conserva ids, ordem e campos.
3. Destino com seis, ou `other-face` com espelho, ou id ausente na face em edição: desenho devolvido sem mudança.
4. Editar a cópia depois não escreve no original. Os objetos de `content` são distintos.

## Validação

- Cada face permanece com no máximo `maxElementsPerFace` (6).
- A face em edição, com espelho, é sempre `principal`.
- O afastamento copiado continua aceito por `paddingsRespectRing`.
