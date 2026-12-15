# Data model: Personalização das duas faces da ficha

Estado em memória da aba. Recarregar volta ao desenho inicial. Não há arquivo de projeto.

Os limites de uma face que a spec não reabre continuam os de `specs/001-local-token-maker/data-model.md`: formatos, tamanho, espessura, texto, ícone, emoji, código, desenho, catálogo e regras de anel.

## TokenDesign

Uma peça.

| Campo | Tipo | Inicial | Regras |
| --- | --- | --- | --- |
| shape | Shape | `square` | Um dos sete formatos atuais |
| sizeMm | number | 32 | 18 a 80, passo 1. Vale para as duas faces |
| thicknessMm | number | 3 | 1,6 a 8, passo 0,2. Vale para as duas faces |
| baseColor | FilamentColor | Black `#000000` | Item do catálogo. Cor do corpo |
| detailColor | FilamentColor | Jade White `#FFFFFF` | Item do catálogo. Cor das marcações e anéis das duas faces |
| mirror | boolean | `false` | Ver transições |
| activeFace | FaceSide | `principal` | Face cujos controles estão abertos. Com `mirror`, permanece `principal` |
| principal | FaceDesign | texto `+10`, anel ligado, relevo 0,8 | Face que a ferramenta já personaliza |
| opposite | FaceDesign | texto vazio, anel desligado, relevo 0,8 | Face lisa até o designer editá-la ou ligar o espelho |

`FaceSide` é `principal` ou `opposite`.

## FaceDesign

Uma face.

| Campo | Tipo | Regras |
| --- | --- | --- |
| content | Content | Texto, ícone, código ou desenho, com os limites atuais. Texto com rótulo vazio é face sem letras e pode ser exportado |
| ring | Ring | Inclusão, largura, recuo e afastamento próprios. Largura mínima do anel ligado: 0,6 mm. Desligado, largura e recuo não entram na peça; o afastamento continua valendo |
| featureStyle | FeatureStyle | `raised`, `flush` ou `engraved`. Anel e conteúdo desta face usam este estilo |
| detailHeightMm | 0.6 \| 0.8 \| 1.2 | Altura desta face. No relevo, entra uma vez na altura anunciada. No nivelado e no baixo-relevo, é o bolso pedido, sujeito ao encaixe abaixo |

O anel inicial da face oposta guarda os mesmos números da principal (`widthMm` 1,9, `insetMm` 0, `contentPaddingMm` 4) com `enabled` falso, para o primeiro ligamento usar essas medidas.

## Altura anunciada

```text
altura = thicknessMm
       + (principal.featureStyle == raised ? principal.detailHeightMm : 0)
       + (face oposta resolvida.featureStyle == raised ? essa altura : 0)
```

O resultado é arredondado a 0,1 mm. Com o espelho desligado e a face oposta sem relevo efetivo, a ficha inicial mede 3,8 mm. Com as duas faces em relevo de 0,8 mm e base de 3 mm, mede 4,6 mm.

## Face oposta resolvida

```text
se mirror: opposite efetivo = cópia de principal
senão:     opposite efetivo = opposite
```

Geometria, verificação, pré-visualização e exportação usam a face resolvida.

## Encaixe do bolso

Uma face é interna quando o estilo resolvido é `flush` ou `engraved` e ela tem anel ou conteúdo para extrudar. Caso contrário o bolso pedido é 0.

```text
orçamento = thicknessMm - 0,4
uma face interna:  bolso = min(altura pedida, orçamento)
duas faces internas: bolso de cada uma = min(altura pedida, orçamento / 2)
```

Baixo-relevo: a profundidade do inserto é `max(0,3, altura pedida × 0,55)` quando o bolso não foi reduzido. Se foi reduzido, o inserto é `min(bolso × 0,55, max(0,3, altura pedida × 0,55))`. Nivelado: o detalhe preenche o bolso resultante. Os dois detalhes não se cruzam e sobra pelo menos 0,4 mm de base entre eles.

## QrPreflight

Um por face cujo conteúdo é código. Os campos continuam os de `specs/001-local-token-maker/data-model.md`. O cálculo usa o afastamento, a margem e o estilo dessa face, e o tamanho e as cores da peça. `minimumSizeMm` só é oferecido se for no máximo 80.

A peça pode ser exportada quando a malha está pronta e nenhuma face tem bloqueio de código, emoji inválido ou desenho inválido.

## ExportResult

| Campo | Significado |
| --- | --- |
| kind | `stl`, `3mf`, `svg` ou `png` |
| face | `principal` ou `opposite` nos arquivos planos. Vazio em STL e 3MF, que são a peça inteira |
| blob | Arquivo completo, ou ausência se a peça não pode ser exportada |
| filename | STL e 3MF identificam o conteúdo da face principal. SVG e PNG incluem a face |
| error | Vazio, ou pedido para tentar de novo ou simplificar o desenho. Bloqueio de face nomeia `Face principal` ou `Face oposta` |

## Transições

```text
abrir a ferramenta
  -> principal = ficha inicial de hoje
  -> opposite = texto vazio, anel desligado
  -> mirror desligado, activeFace principal
  -> altura 3,8 mm

espelho desligado, editar a face ativa
  -> só essa face muda
  -> formato, tamanho, espessura e cores mudam a peça

ligar mirror
  -> opposite = cópia de principal
  -> activeFace = principal
  -> controles da face oposta ocultos

editar com mirror ligado
  -> principal muda
  -> opposite é regravado com a mesma cópia

desligar mirror
  -> opposite conserva a última cópia
  -> controles da face oposta voltam
  -> a próxima edição de uma face não altera a outra

face com código, emoji ou desenho inválido
  -> nenhum STL, 3MF, SVG ou PNG
  -> a mensagem nomeia a face

duas faces com código válido e a outra também válida
  -> um SVG e um PNG por face

aplicar tamanho sugerido
  -> sizeMm da peça muda se o valor couber em 18..80
  -> as duas faces são verificadas de novo

recarregar a página
  -> TokenDesign inicial
```

Valor numérico inválido não substitui o último valor válido da peça nem o anel de nenhuma face.
