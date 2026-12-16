# Contract: menu de contexto do elemento

O menu usa `ContextMenu` de `@base-ui/react`. Só o controle numerado de um elemento já presente o abre. O controle `Adicionar elemento` não o abre.

## Gatilho

1. Cada elemento da face em edição tem um botão com o número, a partir de 1, e o tipo: Texto, Ícone, QR ou SVG.
2. Esse botão expõe `data-element-id` com o id do elemento.
3. O clique esquerdo continua só selecionando o elemento.
4. O clique direito ou o toque longo nesse botão abre o menu. Escape ou um clique fora fecha sem mudar a peça.

## Itens

O popup oferece, nesta ordem:

1. Item de menu com o nome `Duplicar`.
2. Item de menu com o nome `Duplicar na outra face`.

Habilitado ou indisponível segue `duplicateAvailability` em [duplicate-element.md](duplicate-element.md). Item indisponível não altera a peça.

Quando `reason` não é `null`, o popup mostra essa frase num parágrafo. As duas frases aparecem juntas se os dois comandos estiverem recusados por motivos diferentes.

## Efeito

1. `Duplicar` chama `duplicateFaceElement` com `same-face` e grava o desenho devolvido.
2. `Duplicar na outra face` chama `duplicateFaceElement` com `other-face` e grava o desenho devolvido.
3. A lista numerada passa a mostrar a face em edição depois da gravação. A cópia fica com `aria-pressed` verdadeiro.
