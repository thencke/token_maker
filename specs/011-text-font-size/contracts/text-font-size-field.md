# Contract: Campo de tamanho da fonte (TextControls)

## Surface

Painel de controles do elemento de texto ativo (`TextControls`).

## Behavior

1. Existe um controle numérico rotulado para tamanho da fonte em **mm**, distinto do textarea de conteúdo e do seletor/busca de fonte.
2. Valor exibido = `content.fontSizeMm` efetivo (já clampado).
3. Ao alterar o valor:
   - Persistir `fontSizeMm` no `TextContent` via `onChange`.
   - Aplicar clamp inclusivo `[2, 20]`; se o usuário digitar fora da faixa ou não-finito, o campo reflete o valor efetivo.
4. Alterar o tamanho **não** altera `label`, `font` nem `remoteFont`.
5. A pré-visualização 3D e o SVG do diálogo de posicionamento regeneram a letra na nova altura **antes** do download.
6. Elementos ícone / QR / SVG **não** exibem este campo.

## Defaults

- Novo elemento de texto: `6`.
- Dois textos na mesma face podem ter valores diferentes.
