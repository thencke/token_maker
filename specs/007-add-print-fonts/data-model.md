# Data Model: Mais fontes para impressão

## TextFont

União fechada, nesta ordem:

`sans`, `dots`, `lobster`, `luckiest-guy`, `margarine`, `uncial-antiqua`, `heavy-sans`, `condensed`, `monospace`, `slab`, `gothic`, `stencil`, `block`, `futuristic`

Os seis primeiros permanecem. Os oito últimos são as fontes novas.

## RemoteFont

Opcional no elemento de texto. Ausente significa que vale `font`.

| Campo | Regra |
| --- | --- |
| `id` | texto não vazio, o identificador da família no catálogo |
| `family` | texto não vazio, nome visível |
| `style` | `normal` ou `italic` |
| `weight` | inteiro entre 1 e 1000, um dos pesos que a família publica para esse estilo |

## TextContent

| Campo | Regra |
| --- | --- |
| `kind` | `text` |
| `label` | texto livre, como hoje |
| `font` | um valor de `TextFont` |
| `remoteFont` | `RemoteFont` ou ausente |

Escolher uma fonte da lista grava `font` e remove `remoteFont`. Escolher uma família grava `remoteFont` e deixa `font` como estava, para a Sans suave continuar disponível como reserva de caractere. A reserva é sempre `sans`, não o valor anterior de `font`.

## GoogleFamily

Registro do índice, não gravado na ficha.

| Campo | Regra |
| --- | --- |
| `id` | identificador estável |
| `family` | nome mostrado |
| `styles` | lista não vazia de `normal` e/ou `italic` |
| `weights` | lista não vazia de inteiros |

A busca recebe a lista inteira e devolve no máximo 20 itens. Consulta com menos de 2 caracteres, depois de tirar espaços das pontas, devolve lista vazia.

## PrintMetrics

Medição derivada, não gravada.

| Campo | Regra |
| --- | --- |
| `strokeMm` | percentil 20 do traço medial, em milímetros |
| `counterMm` | menor vão interno, ou ausente quando não há furo |
| `islandMm` | menor lado da menor ilha, ou ausente quando não há ilha |

Aviso quando `remoteFont` está presente e (`strokeMm` < 0,4 ou `counterMm` < 0,5). O aviso não altera o elemento e não entra no arquivo.

## Transições

1. Elemento novo continua `{ kind: 'text', label: '', font: 'sans' }`, sem `remoteFont`.
2. Lista fixa → `font` muda, `remoteFont` some.
3. Família carregada → `remoteFont` passa a existir. Falha de rede não chama essa transição.
4. Espelho ligado copia o elemento inteiro, inclusive `remoteFont`.
