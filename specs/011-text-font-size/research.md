# Research: Tamanho fixo da fonte de texto

## Onde guardar o tamanho

**Decision**: Campo `fontSizeMm: number` em `TextContent` (por elemento de texto), não em `FaceElement`.

**Rationale**: O tamanho é tipográfico e só existe para `kind: 'text'`. Espelho e edição de conteúdo já propagam o objeto `content`; ícone/código/desenho não herdam o campo.

**Alternatives considered**: `fontSizeMm` em `FaceElement` — polui tipos sem texto e exige checagens extras. Escala só via `scaleX`/`scaleY` — contradiz a spec (letra adaptativa à caixa) e mantém alças de resize.

## Como a letra deixa de ser adaptativa

**Decision**: Em `display-fonts` / `content-shapes`, desenhar o texto com tamanho tipográfico derivado de `fontSizeMm` e **não** chamar `growToFit` para preencher a caixa útil. Contornos ficam no tamanho natural; `scaleX`/`scaleY` de elementos de texto permanecem em `1` (e são forçados a `1` ao migrar presets antigos).

**Rationale**: Hoje `wrappedContours`/`mixedContours` usam `Math.min(boxWidth, boxHeight) * 0.45` e depois `growToFit`. Remover esse caminho faz a pré-visualização e o sólido (ambos via `contentContours`) coincidirem com o campo.

**Alternatives considered**: Manter `growToFit` e só expor um “tamanho alvo” — a caixa e o afastamento ainda alterariam a letra. Redimensionar só a caixa sem alças — UX confusa e ainda acoplada ao padding.

## Significado de `fontSizeMm` (altura da maiúscula)

**Decision**: `fontSizeMm` é a altura alvo da letra maiúscula na escala da peça (mm). Calcular o tamanho passado ao `opentype` a partir de `OS/2 sCapHeight` quando disponível; senão usar uma fração estável do em (`ascender`/`unitsPerEm`) de forma que a maiúscula meça ~`fontSizeMm`. Centralizar o bloco de contornos no eixo do elemento como hoje.

**Rationale**: A spec (FR-006) e a referência de impressão de 6 mm falam em altura de maiúscula, não em em-square bruto.

**Alternatives considered**: Passar `fontSizeMm` direto como size do opentype — simples, mas a maiúscula ficaria sistematicamente menor que o valor do campo (~0,7× em).

## Limites e UI do campo

**Decision**: Clamp inclusivo `[2, 20]`; default `6`. Campo numérico nos `TextControls` (label em mm), ao lado da escolha de fonte. Valores inválidos/fora da faixa refletem o valor efetivo após clamp.

**Rationale**: FR-007 e FR-008. Reutilizar o padrão visual dos demais inputs do maker.

**Alternatives considered**: Slider sem input — menos preciso para 0,1 mm. Unidades tipográficas (pt) — fora do domínio em mm do produto.

## Sem alças de resize no texto

**Decision**: Em `PlacementDialog`, quando `element.content.kind === 'text'`, não renderizar alças de resize; manter moldura de seleção e arraste de move. Ícone/QR/SVG inalterados. Ignorar/forçar `scale` 1 se algum caminho tentar resize em texto.

**Rationale**: FR-004 / FR-005. Separação clara: tamanho tipográfico no painel; posição na janela de reposicionamento.

**Alternatives considered**: Alças que só mudam `fontSizeMm` — conflita com “não redimensionar” e com o campo explícito.

## Presets e parse legado

**Decision**: Em `preset-parse` (e defaults de domínio), se `fontSizeMm` ausente ou inválido → `6`. Para elementos `text`, se `scaleX`/`scaleY` ≠ 1 no JSON legado, normalizar para `1` ao carregar (posição `offset*` preservada).

**Rationale**: FR-012. Evita letra “tamanho × escala” após a migração.

**Alternatives considered**: Inferir `fontSizeMm` a partir da caixa antiga — frágil (depende de padding, face e `growToFit`) e fora do escopo.

## Espelho

**Decision**: Nenhuma lógica nova: com `mirror`, a face oposta é a principal; `editActiveElement` já propaga `content` (incluindo `fontSizeMm`).

**Rationale**: FR-009 já coberto pelo pipeline atual.

**Alternatives considered**: Campo espelhado à parte — duplicação desnecessária.

## Aviso de impressão (Google Fonts)

**Decision**: Continuar medindo contornos já dimensionados por `fontSizeMm` (e `scale` 1) em `TextControls`; o aviso de traço fino reage ao campo.

**Rationale**: Edge case da spec; `measurePrint` já opera em mm de contorno.

**Alternatives considered**: Aviso baseado só no valor numérico sem geometria — impreciso por família.

## Testes

**Decision**: Vitest para clamp/`defaultFontSizeMm`, parse legado sem `fontSizeMm`, e geração de contornos com altura de maiúscula ≈ valor pedido (tolerância ~0,1 mm). Playwright opcional no polish: campo altera preview; texto sem `data-handle` no diálogo.

**Rationale**: Domínio + geometria cobrem SC-002 barato; e2e cobre SC-001/SC-003 se o tempo permitir na fase polish.

**Alternatives considered**: Só e2e — regressão cara para clamp e migração.
