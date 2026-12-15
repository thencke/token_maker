# Contract: tela das duas faces

Uma tela, a do criador atual. Textos da interface em português. O layout de `specs/002-fix-preview-layout` permanece: em janela larga, só a coluna de parâmetros rola; a pré-visualização fica no lugar.

## Regiões

1. **Formato.** Continua uma vez, na peça.
2. **Faces.** Interruptor "Espelhar faces". Com ele desligado, dois botões: "Face principal" e "Face oposta". O pressionado é `activeFace`. Com ele ligado, os dois botões ficam ocultos e a edição vale para a face principal, reaplicada na oposta.
3. **Conteúdo, anel e estilo.** Os painéis atuais, ligados à face em edição. Com o espelho ligado, não há segundo conjunto de painéis.
4. **Medidas e cores.** Continuam uma vez, na peça.
5. **Pré-visualização.** Arrastar gira e a rolagem aproxima. As duas faces estão na peça. A legenda continua `largura × profundidade × altura` em milímetros, com a altura de `data-model.md`. Enquanto a cena prepara, a exportação não gera arquivo.
6. **Bloqueio.** Se uma face falha, um alerta nomeia "Face principal" ou "Face oposta" e o motivo, mesmo que a face em edição seja a outra. As duas falhas aparecem juntas.
7. **Exportação.** STL e 3MF baixam a peça inteira. Cada face em modo código mostra "SVG" e "PNG" com o nome da face. Esses quatro controles no máximo ficam habilitados só quando a peça inteira pode ser exportada. Falha de geometria mostra o alerta já usado hoje e não baixa arquivo parcial.

## Painéis que não mudam de regra

Texto, ícone, código e desenho conservam os campos, limites e o aviso de senha de Wi-Fi da tela atual. O botão de aplicar tamanho mínimo continua no código da face em edição e muda o tamanho da peça.

## O que a tela não ganha

Seletor para trocar qual lado é a principal, terceira cor, formato diferente por face, confirmação ao ligar o espelho, projeto salvo.
