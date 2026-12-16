# Contract: lista de fontes e busca

O painel é o de texto já existente. Os identificadores abaixo são estáveis para teste.

## Lista fixa

1. O seletor continua `#token-font`.
2. A ordem é a de `TextFont` em `data-model.md`. Os rótulos visíveis são: Sans suave, Matriz de pontos, Lobster, Luckiest Guy, Margarine, Uncial Antiqua, Sans pesada, Condensada, Monoespaçada, Serifada, Gótica, Estêncil, Bloco, Futurista.
3. Cada item mostra o rótulo e um elemento `[data-font-sample]` com o texto `Aa1` desenhado naquela fonte. Nas fontes de arquivo, a amostra usa `@font-face` do mesmo TTF. Na Matriz de pontos, a amostra é um SVG de círculos.
4. Escolher um item grava `font` e remove `remoteFont`. A pré-visualização e o STL/3MF usam essa fonte.

## Busca

1. O campo é `#google-font-query`. O texto de apoio diz que a busca usa o catálogo do Google Fonts.
2. Com menos de 2 caracteres úteis, `#google-font-results` fica vazio e a fonte do elemento não muda.
3. Com 2 ou mais, a lista mostra no máximo 20 opções. Cada opção é `[role="option"]` com `data-family-id` igual ao `id` da família, o nome da família e `[data-font-sample]` com `Aa1`.
4. Ao escolher a família, aparece `#google-font-style`. Cada opção vale `{style}-{weight}`, por exemplo `normal-400`. O rótulo de `normal-400` é "Regular". O de `normal-700` é "Bold". O de `italic-400` é "Regular itálico". Os demais mostram o número e, se for itálico, a palavra "itálico".
5. A opção inicial é `normal-400` quando existir. Senão, o primeiro estilo publicado e, nele, o peso 400 ou o primeiro peso.
6. Enquanto o TTF não chega, a letra da peça permanece a anterior. Sucesso grava `remoteFont` com `id`, `family`, `style` e `weight`.
7. Falha de índice ou de arquivo mostra `[data-font-error]` com o texto "A fonte não pôde ser obtida." e não altera o elemento.
8. Nome sem famílias deixa a lista vazia, sem mensagem de erro e sem mudar o elemento.

## Aviso

1. Só família remota gera aviso. As 14 fontes da lista não mostram `[data-print-warning]`.
2. O aviso fica no painel do texto selecionado, em `[data-print-warning]`.
3. O texto começa com `Face principal, elemento N` ou `Face oposta, elemento N`, com N a partir de 1, e diz que o traço fica fino para impressão.
4. O botão STL permanece habilitado se o restante da peça for válido.

## Fora deste painel

Envio de arquivo, edição do contorno, fonte em ícone, código ou desenho.
