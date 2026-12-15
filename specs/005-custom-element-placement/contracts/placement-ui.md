# Contract: janela de posicionamento e lista de elementos

Uma tela, a do criador atual. Textos da interface em português. O layout de `specs/002-fix-preview-layout` permanece.

## Lista na coluna de parâmetros

1. A lista fica na face em edição, acima dos controles de texto, ícone, código ou desenho.
2. Cada linha mostra um nome curto: o texto, o ícone ou o emoji, "Código", ou o nome do arquivo. Dois nomes iguais continuam distinguíveis pela ordem.
3. A linha pressionada é `activeElementId`. Tipo, conteúdo e "Afastamento do conteúdo" editam só essa linha.
4. "Adicionar elemento" inclui um texto vazio no centro, selecionado. Com seis elementos, o botão fica desabilitado e a coluna explica o limite de seis.
5. "Remover elemento" tira a linha selecionada. Sem linhas, a face não mostra tipo nem afastamento, e "Reposicionar" não aparece.
6. O anel perde o campo de afastamento. Largura e recuo do anel continuam no painel do anel.

## Janela

1. "Reposicionar" abre uma janela modal com título "Reposicionar".
2. A vista é um desenho de cima, parado, no formato e nas medidas da peça. Cima da vista é o Y positivo. O anel aparece como guia e não bloqueia o arraste.
3. Com o espelho desligado, a janela oferece "Face principal" e "Face oposta". Trocar de face não apaga o arraste da outra.
4. Com o espelho ligado, esses dois botões ficam ocultos e um texto diz que a face oposta acompanha a principal.
5. Apontar um elemento o seleciona. Arrastar move só ele. O ponteiro para quando o próximo passo deixaria o elemento fora do contorno.
6. Elemento que já sai do contorno no centro aparece centralizado, sem arraste, com a frase "Este elemento já passa da borda. Reduza o conteúdo ou aumente a face para poder movê-lo."
7. "Centralizar" zera o rascunho do elemento selecionado.
8. "Confirmar" grava e fecha. "Cancelar" fecha sem gravar. Enquanto a janela está aberta, a pré-visualização tridimensional e os downloads usam a última posição confirmada.

## Bloqueio e exportação

1. Falha de um elemento nomeia a face, a posição na lista começando em 1 e o motivo. Exemplo: "Face principal, elemento 2: ...".
2. Cada elemento código exportável ganha "SVG" e "PNG" com a face e o número do elemento. Os arquivos seguem `exportFilename` com esse índice.
3. STL e 3MF continuam a peça inteira, só quando todos os elementos válidos e a pré-visualização estão prontos.

## O que a tela não ganha

Rotação do elemento, campo numérico de posição, reordenação, sétimo elemento, posição própria do anel, gravação entre sessões.
