# Contract: Posicionamento de texto sem resize

## Surface

`PlacementDialog` — janela de reposicionamento dos elementos da face.

## Behavior

1. Com um elemento `content.kind === 'text'` selecionado:
   - Moldura de seleção **pode** aparecer.
   - Alças de resize (`data-handle`) **não** são renderizadas.
   - Arraste do corpo do path move só `offsetXmm` / `offsetYmm`.
2. Com ícone, QR ou SVG selecionado:
   - Moldura e alças de resize permanecem como na feature 006.
3. Confirmar / cancelar o diálogo:
   - Não altera `fontSizeMm`.
   - Cancelar descarta offsets mexidos nessa abertura (comportamento atual).
4. Contornos do texto no diálogo usam `fontSizeMm` (tamanho natural); `scaleX`/`scaleY` do texto permanecem `1`.

## Non-goals

- Não mapear alças para editar `fontSizeMm`.
- Não mudar snap de eixos nem clamp de contorno para tipos não-texto.
