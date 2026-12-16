# Contract: catálogo remoto

Funções puras mais dois endereços. Testes substituem `fetch`.

## Índice

`GET https://api.fontsource.org/v1/fonts`

1. A resposta é uma lista JSON.
2. Entram só itens com `type` igual a `google`.
3. De cada item saem `id`, `family`, `styles` e `weights`.
4. Falha de rede ou JSON inválido rejeita a carga. A interface mostra "A fonte não pôde ser obtida."

## Busca

`searchFamilies(families, query)`:

1. `query` sem espaços nas pontas com comprimento menor que 2 devolve `[]`.
2. Comparação sem diferenciar maiúsculas.
3. Famílias cujo nome começa pelo texto vêm antes das que só contêm o texto.
4. Dentro do grupo, ordenar com `localeCompare` em `pt`.
5. No máximo 20 itens.
6. Uma consulta mais nova descarta o resultado de uma consulta anterior ainda não pintada.

## Variante

`GET https://api.fontsource.org/v1/fonts/{id}`

1. Os estilos e pesos vêm de `variants`.
2. O arquivo é `variants[weight][style].latin.url.ttf` quando `latin` existe. Senão, o primeiro subconjunto que tiver `url.ttf`.
3. O corpo é um TTF. `opentype.parse` produz a fonte.
4. A chave de cache é `id`, `style` e `weight`.
5. Estilo inicial: `normal` e peso `400` se ambos existirem. Senão o primeiro estilo da lista e, nesse estilo, o peso `400` ou o primeiro peso publicado.

## Caractere reserva

O TTF remoto que não desenha um caractere não impede os outros. Esse caractere usa o contorno da Sans suave.
