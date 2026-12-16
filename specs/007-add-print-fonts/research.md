# Research: Mais fontes para impressão

## Decision: oito TTF estáticos, um por estilo

**Rationale**: `opentype.js` já transforma TTF em contorno. Arquivo estático evita eixo variável, que nasceria no peso fino se ninguém ajustasse `wght`. As oito faces cobrem o conjunto exigido (A–Z, a–z, dígitos, espaço, `+ − = / # . , ! ? :` e os acentos do português) e se distinguem pelo retângulo de "Ação +10".

| Rótulo | Arquivo | Papel |
| --- | --- | --- |
| Sans pesada | `ArchivoBlack-Regular.ttf` | Grotesca extra-grossa |
| Condensada | `BarlowCondensed-Bold.ttf` | Estreita e grossa |
| Monoespaçada | `SpaceMono-Bold.ttf` | Largura igual, peso bold |
| Serifada | `ZillaSlab-Bold.ttf` | Serifa de laje grossa |
| Gótica | `UnifrakturCook-Bold.ttf` | Fraktur grossa, distinta da Uncial |
| Estêncil | `SairaStencilOne-Regular.ttf` | Recortes com ilhas largas |
| Bloco | `PressStart2P-Regular.ttf` | Quadrados ligados, distinto da matriz de pontos |
| Futurista | `Audiowide-Regular.ttf` | Display de traço contínuo |

Todas estão no repositório `google/fonts`, licença OFL 1.1, e entram em `src/assets/fonts/` junto com o texto da licença. `NOTICE.txt` ganha uma linha por arquivo.

**Alternatives considered**: Outfit e Orbitron variáveis exigiriam `font.variation.set`. Anton não tem minúsculas. UnifrakturCook foi preferida a Germania One e MedievalSharp porque o corpo do traço, no percentil 20, fica acima de 0,4 mm a 6 mm de altura.

## Decision: métrica de impressão no contorno rasterizado

**Rationale**: O spec fala em milímetros de traço, vão e ilha. O contorno sozinho não diz a espessura. A medição rasteriza o preenchimento nonzero a 16 px/mm, calcula a distância chanfrada até o fundo e toma o percentil 20 das larguras mediais (`2 × distância`) cujo raio é de pelo menos 2 px. Esse piso descarta o pixel de quina que toda curva rasterizada produz. O vão é o menor diâmetro inscrito de um buraco que não toca a borda da amostra. A ilha é a menor caixa de um componente 4-conectado.

Para as oito fontes, a amostra é a letra H escalada até 6 mm de altura da caixa, mais A, O e 8 na mesma escala. O percentil 20 do traço precisa ser ≥ 0,4 mm. Cada buraco precisa de ≥ 0,5 mm. Na Estêncil, cada ilha de "A" e "O" precisa de ≥ 0,8 mm nos dois lados.

No aviso da família remota, a mesma medição usa o contorno já em milímetros, depois da escala do elemento, sem forçar 6 mm.

**Alternatives considered**: Medir só a caixa do glifo não distingue traço de contraforma. Exigir o mínimo absoluto do eixo medial reprova o pixel de quina até de uma grotesca grossa (o piso cai em `2 × 2 / 16 = 0,25 mm`).

## Decision: índice Fontsource e TTF da variante

**Rationale**: A busca precisa de uma lista de nomes. `https://fonts.google.com/metadata/fonts` não envia `Access-Control-Allow-Origin` e envia `Cross-Origin-Resource-Policy: same-site`, então a página não consegue lê-lo. `https://api.fontsource.org/v1/fonts` envia `Access-Control-Allow-Origin: *` e marca as famílias do Google Fonts com `type: "google"`. O detalhe `https://api.fontsource.org/v1/fonts/{id}` traz `variants[peso][estilo][subset].url.ttf`. O arquivo latino em TTF entra direto no `opentype.parse`, sem decodificar WOFF2. `fonts.gstatic.com` entrega WOFF2 fatiado por `unicode-range`; juntar fatias é mais frágil do que um TTF já instanciado no peso pedido.

A busca é local, depois de um único carregamento do índice. Menos de 2 caracteres não lista nada. No máximo 20 famílias: primeiro as que começam pelo texto, sem diferenciar maiúsculas, depois as que apenas contêm; dentro do grupo, ordem `pt`. O estilo inicial é `normal` + peso 400 quando os dois existem; senão o primeiro estilo publicado e, nele, o peso 400 ou o primeiro peso.

**Alternatives considered**: API oficial `webfonts/v1` exige chave no navegador. CSS2 do Google mais `wawoff2` acrescenta WASM e ainda parte a fonte em subconjuntos. Embutir a lista no build deixa de consultar o catálogo no momento do uso.

## Decision: `remoteFont` opcional, sem trocar o tipo das seis fontes

**Rationale**: `font` continua a união das fontes embutidas. `remoteFont`, quando presente, é a família em uso. Escolher um item da lista apaga `remoteFont`. Isso evita reescrever cada literal `{ font: 'sans' }` e mantém peças antigas na mesma letra.

**Alternatives considered**: Substituir `font: TextFont` por um objeto discriminado obrigaria todo teste e todo elemento já gravado na sessão a mudar de forma, sem mudar o comportamento das seis fontes.

## Decision: amostra "Aa1" com a própria fonte

**Rationale**: As fontes de arquivo ganham `@font-face` apontando para o mesmo TTF. A matriz de pontos não é arquivo: a amostra é um SVG pequeno dos círculos de "Aa1". Na busca, a amostra usa a família CSS da variante regular enquanto o TTF da variante escolhida alimenta o sólido.

**Alternatives considered**: Rasterizar toda a lista com `opentype.js` atrasa a abertura do seletor. Mostrar só o nome não cumpre a amostra pedida.
