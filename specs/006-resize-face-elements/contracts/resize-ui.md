# Contract: moldura de redimensionamento

A janela é a de `specs/005-custom-element-placement/contracts/placement-ui.md`. Esta versão acrescenta a moldura.

## Moldura

1. Só o elemento selecionado e com desenho mostra a moldura.
2. A moldura é a caixa do desenho já escalado, na vista de cima.
3. Há oito alças: `n`, `s`, `e`, `w`, `ne`, `nw`, `se` e `sw`. Cada uma expõe `data-handle` com esse nome e `data-element-id` do elemento.
4. Arrastar `e` ou `w` muda só a largura. Arrastar `n` ou `s` muda só a altura. Arrastar um canto muda as duas no mesmo gesto, sem restaurar a proporção anterior. Com Shift pressionado, o canto mantém a proporção do início do gesto. Shift numa alça lateral não muda essa regra.
5. O lado ou canto oposto à alça permanece na mesma posição da face durante o gesto.
6. O lado alterado não fica menor que 1 mm. A alça para quando o desenho deixaria o contorno externo.
7. Arrastar o interior do desenho continua mudando só o lugar.

## Confirmação

1. O rascunho da janela inclui escala e lugar. A pré-visualização tridimensional não muda até Confirmar.
2. Cancelar restaura escala e lugar da abertura.
3. Editar "Afastamento do conteúdo" põe `scaleX` e `scaleY` daquele elemento de volta em 1.

## O que a janela não ganha

Rotação, campo numérico de largura ou altura, alças no anel. A proporção só trava com Shift numa alça de canto.
