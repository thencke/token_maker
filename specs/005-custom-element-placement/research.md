# Research: Posicionamento personalizado dos elementos da ficha

Decisões para implementar `specs/005-custom-element-placement/spec.md` no criador local já existente. Nenhuma biblioteca nova.

## 1. Lista de elementos no lugar do conteúdo único

- **Decision**: `FaceDesign.content` sai. Entra `elements: FaceElement[]`, no máximo 6, mais `activeElementId`. Cada item tem `id`, `content`, `contentPaddingMm`, `offsetXmm` e `offsetYmm`. `Ring` perde `contentPaddingMm`. Na abertura, a face principal tem um texto "+10", afastamento 4 mm e deslocamento 0, 0, com id estável `element-1`. A face oposta nasce com a lista vazia. A ordem do array é a ordem da vista de cima: o último fica por cima.
- **Rationale**: A spec pede mais de uma marcação por face, cada uma com tamanho e lugar. O afastamento único da face não deixa dois desenhos encolherem separados. A face oposta vazia continua lisa, porque hoje o texto vazio também não marca.
- **Alternatives considered**: Manter `content` e acrescentar só um deslocamento rejeitado porque a terceira história pede vários elementos. Deixar o afastamento na face rejeitado porque os dois desenhos encolheriam juntos.

## 2. Deslocamento a partir do centro, limitado pelo contorno

- **Decision**: `offsetXmm` e `offsetYmm` são milímetros a partir do centro, no olhar de fora da face. Positivo em X é para a direita; positivo em Y é para cima. `contentContours` continua devolvendo o elemento centrado na origem. A peça translada esse contorno e, na face oposta, aplica o `mirrorPointsX` que já existe. Cabe se todos os pontos transladados estão dentro do polígono de `profilePoints`, com folga de 0,05 mm. Se o pedido sai, a ferramenta anda em linha reta de volta ao centro até o maior trecho que ainda cabe. Se nem no centro cabe, o deslocamento fica 0, 0 e esse elemento não se arrasta.
- **Rationale**: A spec mede o lugar pelo centro e exige o elemento inteiro dentro do contorno externo. Texto longo que já ultrapassa a borda continua centralizado. O anel não entra nesse teste, então a marcação pode cobri-lo.
- **Alternatives considered**: Guardar a posição do canto do elemento rejeitado porque a spec fala em distância ao centro. Usar só a caixa retangular do afastamento como cerca rejeitado porque o círculo e o triângulo cortam essa caixa. Impedir cobrir o anel rejeitado pela spec.

## 3. Rascunho na janela, sólido só ao confirmar

- **Decision**: `PlacementDialog` guarda os deslocamentos da abertura em estado local. O arraste atualiza só o SVG, com `viewBox` em milímetros e o eixo Y invertido para cima ser positivo. Confirmar grava na face e fecha. Cancelar descarta. `buildToken` lê somente o desenho confirmado, então a pré-visualização tridimensional não acompanha o arraste. Centralizar zera o rascunho do elemento apontado e também só entra na peça ao confirmar.
- **Rationale**: A spec separa o gesto da gravação. Reconstruir o sólido a cada movimento de ponteiro atrasaria o arraste.
- **Alternatives considered**: Gravar o deslocamento durante o arraste rejeitado porque cancelar não conseguiria voltar sem uma cópia extra, e o sólido piscaria. Um campo numérico além do arraste rejeitado pela spec.

## 4. Duas faces e espelho

- **Decision**: Com o espelho desligado, a janela tem os botões "Face principal" e "Face oposta". Trocar de face conserva o rascunho da face deixada. Confirmar grava as faces alteradas nessa abertura. Com o espelho ligado, a janela edita só a face principal e `setMirror` continua copiando a face inteira, agora com a lista e os deslocamentos. O deslocamento é o mesmo nos dois olhares de fora; o espelhamento em X da malha oposta permanece o que já torna o texto legível.
- **Rationale**: A spec pede faces independentes e, no espelho, o outro lado acompanhando o elemento movido. Copiar a face inteira já é o contrato do espelho.
- **Alternatives considered**: Espelhar o número de X ao copiar, invertendo esquerda e direita no olhar de fora, rejeitado porque o outro lado deve mostrar o mesmo lugar relativo com leitura correta.

## 5. Afastamento, código e vários elementos

- **Decision**: O afastamento digitado vale só para o elemento selecionado. Valor vazio, negativo ou fora da faixa `mínimo da face` até `min(largura, altura) / 2 - 0,3` não altera o número já gravado. O mínimo continua `recuo + largura do anel` quando o anel está ligado, e 0,4 mm quando está desligado. Se a face encolhe e o afastamento deixa de caber, ele desce ao novo máximo e o deslocamento é limitado de novo. O anel que não couber com os afastamentos atuais continua recusado, como hoje. Cada código usa o afastamento do próprio elemento na verificação. A referência plana leva o índice do elemento no nome. Dois elementos da mesma face são unidos na mesma seção de detalhe, na mesma altura. Onde se cruzam, a altura não dobra.
- **Rationale**: A spec mantém os limites atuais, pede tamanho independente e uma só altura de detalhe. O módulo do código depende do tamanho do elemento, não do lugar.
- **Alternatives considered**: Uma segunda altura no cruzamento rejeitada pela spec. Verificar o código pela área que sobra depois do deslocamento rejeitado porque o lugar não pode encolher o símbolo.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece no contexto técnico. A constituição do repositório continua um modelo não ratificado e não adiciona restrição.
