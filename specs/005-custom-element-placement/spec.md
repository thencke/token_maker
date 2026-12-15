# Feature Specification: Posicionamento personalizado dos elementos da ficha

**Feature Branch**: `005-custom-element-placement`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Atualmente qualquer tipo de desenho da ficha como texto, qr, svg, etc é posicionado ao centro da ficha e não temos como mudar isso. O gerador continua posicionando ao centro por padrão. Um botão abre uma janela com a forma geométrica escolhida, no tamanho escolhido, vista de cima da peça. O designer clica e arrasta para reposicionar o desenho dentro dos limites da ficha. Ao confirmar, a posição fica gravada e a peça tridimensional passa a respeitar o novo lugar. As duas faces se reposicionam de forma independente, exceto com o modo espelho ligado: ao reposicionar um elemento, o outro lado acompanha. A mesma face pode incluir mais de um elemento, como dois desenhos diferentes, que nascem um por cima do outro no centro e podem ser movidos para deixar de se misturar."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mover o desenho para fora do centro (Priority: P1)

O designer mantém o texto, o ícone, o código ou o desenho que já colocou na face e deixa de aceitar que ele fique sempre no meio. Abre uma vista de cima da peça, arrasta a marcação para outro ponto dentro do contorno e confirma. A pré-visualização e o arquivo baixado mostram a marcação nesse novo lugar.

**Why this priority**: O bloqueio de hoje é a marcação presa ao centro. Sem poder soltá-la em outro ponto da face, vários elementos na mesma face não resolvem o pedido.

**Independent Test**: Na ficha inicial, abrir a janela de posicionamento, arrastar o "+10" para junto da borda superior, confirmar, girar a pré-visualização e baixar o modelo. A marcação deixa o centro e permanece inteira dentro do contorno.

**Acceptance Scenarios**:

1. **Given** a ferramenta aberta pela primeira vez, **When** o designer não abre a janela de posicionamento, **Then** a marcação da face principal continua no centro, como hoje, e a face oposta continua lisa.
2. **Given** uma face com um texto, um ícone, um código ou um desenho que cabe inteiro no contorno, **When** o designer aciona Reposicionar, **Then** abre uma janela com essa face vista de cima, parada, no formato e nas medidas já escolhidos, com a marcação no tamanho já escolhido.
3. **Given** a janela aberta, **When** o designer arrasta a marcação, **Then** ela acompanha o ponteiro e para ao encostar no contorno externo, sem que nenhuma parte fique fora da face.
4. **Given** a marcação arrastada para um novo lugar e ainda não confirmada, **When** o designer olha a pré-visualização tridimensional ou baixa um arquivo, **Then** a peça continua na última posição confirmada. Na abertura, essa posição é o centro.
5. **Given** um arraste ainda não confirmado, **When** o designer cancela ou fecha a janela sem confirmar, **Then** a marcação volta ao lugar confirmado anteriormente e a pré-visualização não muda.
6. **Given** um arraste dentro do contorno, **When** o designer confirma, **Then** a janela fecha, a posição fica gravada para o restante da sessão e a pré-visualização tridimensional e os arquivos baixados mostram a marcação nesse lugar.
7. **Given** uma marcação já fora do centro, **When** o designer abre a janela e aciona Centralizar, e em seguida confirma, **Then** a marcação volta ao centro da face.
8. **Given** uma face sem nenhum elemento, **When** o designer procura Reposicionar, **Then** o comando não é oferecido.

---

### User Story 2 - Posicionar cada face por conta própria (Priority: P2)

O designer coloca a marca da face principal num canto e a da face oposta noutro. Com o modo espelho ligado, o movimento de um lado acompanha o outro, para os dois lados continuarem iguais.

**Why this priority**: A peça já tem duas faces. O reposicionamento só fica completo quando cada lado guarda o seu lugar, e quando o espelho continua copiando o que está na face principal.

**Independent Test**: Com o espelho desligado, deixar o texto da face principal junto à borda superior e o ícone da face oposta junto à borda inferior. Girar a peça e ver cada marca no seu lado. Ligar o espelho, mover a marca e ver os dois lados acompanharem.

**Acceptance Scenarios**:

1. **Given** o modo espelho desligado e as duas faces com marcação, **When** o designer abre a janela de posicionamento, **Then** pode escolher qual face está ajustando, e a vista de cima mostra só os elementos dessa face.
2. **Given** o modo espelho desligado, **When** o designer confirma um novo lugar só na face oposta, **Then** a face principal permanece onde estava.
3. **Given** o modo espelho ligado, **When** o designer abre a janela, **Then** não há escolha de face oposta, e a janela deixa claro que o outro lado acompanha a face principal.
4. **Given** o modo espelho ligado e mais de um elemento na face, **When** o designer arrasta um elemento e confirma, **Then** o elemento correspondente da outra face vai para o mesmo lugar em relação ao centro dessa face, e os demais elementos não se movem.
5. **Given** o modo espelho ligado, **When** o designer olha cada face por fora, **Then** texto e código continuam legíveis nesse lado, no lugar confirmado.
6. **Given** a face oposta já posicionada de outro jeito, **When** o designer liga o modo espelho, **Then** a face oposta passa a repetir os elementos e as posições da face principal.
7. **Given** o modo espelho estava ligado, **When** o designer o desliga, **Then** as duas faces continuam com os mesmos lugares, e um novo arraste só na face oposta deixa a face principal como estava.

---

### User Story 3 - Colocar mais de um elemento na mesma face (Priority: P3)

O designer põe dois desenhos, ou um texto e um ícone, na mesma face. Eles nascem um por cima do outro, no centro. Depois ele diminui o tamanho de cada um, se precisarem caber separados, e arrasta um para cima e outro para baixo para que deixem de se misturar.

**Why this priority**: Mover uma marcação única já entrega o pedido principal. Vários elementos na mesma face são o uso que aproveita esse movimento.

**Independent Test**: Adicionar um segundo desenho na face principal, ver os dois no centro, aumentar o afastamento de cada um até caberem em regiões diferentes, arrastar um para cima e outro para baixo, confirmar e baixar o modelo. Os dois aparecem separados na mesma face.

**Acceptance Scenarios**:

1. **Given** uma face com um elemento, **When** o designer adiciona outro, **Then** a face passa a ter os dois, o novo fica selecionado, nasce no centro, por cima do anterior na vista de cima, e usa o afastamento padrão da ferramenta, ajustado se a face não comportar esse valor.
2. **Given** dois elementos centralizados que ainda se cruzam, **When** o designer abre a janela, **Then** a vista de cima mostra os dois, com o mais recente por cima no trecho em que se cruzam.
3. **Given** dois elementos pequenos o bastante para ocuparem regiões diferentes da face, **When** o designer arrasta um para cima e outro para baixo e confirma, **Then** a pré-visualização e o arquivo baixado mostram os dois separados, na mesma face.
4. **Given** dois elementos grandes demais para se separarem sem sair do contorno, **When** o designer aumenta o afastamento de um deles, **Then** só esse elemento encolhe, o outro conserva o tamanho, e a posição de cada um é trazida para dentro se o novo tamanho não couber onde estava.
5. **Given** vários elementos na face, **When** o designer escolhe qual está em edição, **Then** texto, ícone, código, desenho e afastamento mudam só esse elemento. Anel, estilo e altura de detalhe continuam valendo para a face inteira.
6. **Given** o sexto elemento já presente na face, **When** o designer tenta adicionar outro, **Then** a face permanece com seis e a ferramenta explica o limite.
7. **Given** dois ou mais elementos, **When** o designer remove o que está selecionado, **Then** esse elemento sai da face, os outros ficam nos seus lugares e a seleção passa para o que estava atrás. Sem elementos, a face fica sem marcação e pode ser exportada se o restante da peça for válido.
8. **Given** dois códigos válidos na mesma face e a peça liberada para exportação, **When** o designer baixa as referências planas, **Then** cada código gera os seus arquivos, identificados pela face e pelo elemento.
9. **Given** o modo espelho ligado, **When** o designer adiciona ou remove um elemento na face principal, **Then** a face oposta recebe a mesma lista, na mesma ordem e nas mesmas posições.

---

### Edge Cases

- Texto, ícone, código e desenho usam a mesma janela e a mesma regra de contorno. O tipo do elemento não ganha um jeito diferente de arrastar.
- Ícone, código e desenho que cabem no centro permanecem inteiros dentro do contorno externo em qualquer posição confirmada. O arraste não os deixa sair.
- Mover um código válido não muda o tamanho do módulo nem a verificação desse código. Um código que já falha na verificação continua sem download, no centro ou fora dele. O lugar não encolhe o código para fazê-lo caber.
- Texto que, mesmo no centro, já ultrapassa o contorno pela regra atual de palavra longa continua centralizado. A janela explica que esse texto não pode ser deslocado até caber por inteiro. Os demais elementos da face continuam podendo ser movidos.
- Mudar formato, largura ou altura da face conserva a distância de cada elemento ao centro e traz o elemento para dentro se a nova face não comportar o lugar antigo. Se ele só couber no centro, volta ao centro.
- Aumentar o afastamento de um elemento pode empurrá-lo de volta para dentro. Diminuir o afastamento não altera o lugar, desde que o elemento continue dentro do contorno.
- Trocar o tipo ou o conteúdo de um elemento conserva a posição e a ordem, se o novo conteúdo ainda couber. Se não couber, o elemento volta ao centro.
- O anel pode ficar por baixo da marcação. O limite do arraste é o contorno externo da face, e o anel não cria uma segunda cerca.
- Onde dois elementos da mesma face se cruzam, o detalhe continua o da face: um relevo, um nivelado ou um baixo-relevo, numa só altura. A vista de cima mostra o elemento mais recente por cima.
- Uma face pode misturar texto, ícone, código e desenho. Cada elemento gasta a própria cota de caracteres, de arquivo e de código, a mesma que hoje vale para um conteúdo único.
- Texto vazio não desenha letras, não impede a exportação e pode ocupar um lugar. Código, emoji e desenho continuam exigindo dados válidos naquele elemento.
- Elemento inválido bloqueia a exportação da peça. A mensagem nomeia a face e o elemento, mesmo que os outros estejam válidos.
- A face oposta sem elementos continua exportável quando a face principal está válida.
- Dois downloads seguidos não misturam a posição antiga com a nova. Cada arquivo usa as posições confirmadas no momento do clique.
- Enquanto a pré-visualização tridimensional não está pronta, o download não produz arquivo.
- Fechar ou recarregar a ferramenta descarta elementos e posições, junto com o restante da peça. Nada disso sai do computador.
- Ligar o espelho substitui na hora a lista e as posições da face oposta. Desligar o espelho não recupera o que havia antes da cópia.
- Cancelar a janela depois de ter ajustado as duas faces descarta os dois ajustes feitos nessa abertura. Confirmar grava os ajustes das faces mexidas nessa abertura.
- Afastamento vazio, negativo ou acima do máximo daquele elemento não altera o tamanho já confirmado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada face MUST poder ter de zero a seis elementos. Na abertura, a face principal MUST ter um único elemento de texto "+10", centralizado, e a face oposta MUST ter zero elementos. O anel, o estilo e a altura de detalhe iniciais MUST permanecer os de hoje.
- **FR-002**: Enquanto o designer não confirmar outro lugar, cada elemento MUST permanecer no centro da face. Um único elemento centralizado MUST produzir a mesma marcação que a ferramenta produz hoje para aquele conteúdo, afastamento, formato e tamanho.
- **FR-003**: A ferramenta MUST oferecer o comando Reposicionar quando a face em edição tiver ao menos um elemento. Com a face sem elementos, o comando MUST NOT aparecer.
- **FR-004**: A janela de posicionamento MUST mostrar a face vista de cima, sem giro, no formato e nas medidas já escolhidos para a peça, com cada elemento no tamanho já escolhido para ele.
- **FR-005**: Na janela, o designer MUST poder apontar um elemento e arrastá-lo. Os outros elementos dessa face MUST permanecer nos lugares em que estavam ao começar o arraste.
- **FR-006**: O arraste MUST manter ícone, código e desenho inteiros dentro do contorno externo da face. Texto que já ultrapassa o contorno no centro MUST permanecer centralizado e MUST NOT ganhar deslocamento até caber por inteiro. A janela MUST explicar esse impedimento.
- **FR-007**: Confirmar MUST gravar as posições ajustadas nessa abertura e MUST atualizar a pré-visualização tridimensional e os arquivos baixados. Cancelar ou fechar sem confirmar MUST descartar o que foi arrastado nessa abertura.
- **FR-008**: Antes da confirmação, a pré-visualização tridimensional e os downloads MUST continuar na última posição confirmada.
- **FR-009**: A janela MUST oferecer Centralizar para o elemento apontado. O efeito MUST entrar na peça só depois de confirmar.
- **FR-010**: Com o modo espelho desligado, a janela MUST permitir escolher a face principal ou a face oposta, e uma posição confirmada numa face MUST NOT alterar a outra.
- **FR-011**: Com o modo espelho ligado, a janela MUST editar a face principal, MUST ocultar a escolha da face oposta e MUST aplicar ao elemento correspondente da face oposta o mesmo deslocamento em relação ao centro, com texto e código legíveis pelo lado de fora.
- **FR-012**: Ligar o modo espelho MUST copiar para a face oposta a lista, a ordem, o conteúdo, o afastamento e as posições da face principal. Desligar o modo espelho MUST conservar essa cópia.
- **FR-013**: O designer MUST poder adicionar um elemento à face em edição, até o sexto. O novo elemento MUST nascer centralizado, na frente dos anteriores na vista de cima, selecionado, no tipo texto vazio, com o afastamento padrão da ferramenta ajustado aos limites da face. O sétimo elemento MUST ser recusado com uma explicação, sem alterar os seis existentes.
- **FR-014**: O designer MUST poder selecionar um elemento da face e alterar só nele o tipo, o conteúdo e o afastamento. Os tipos continuam texto, ícone, código e desenho vetorial. Anel, inclusão, largura, recuo, estilo e altura de detalhe MUST continuar sendo da face e MUST valer para todos os elementos dessa face.
- **FR-015**: Cada elemento MUST obedecer aos limites já em vigor para um conteúdo único, com cota própria: caracteres do texto, fontes, ícones, emoji, legenda e carga do código, tamanho e complexidade do desenho, e caracteres aceitos.
- **FR-016**: O afastamento de cada elemento MUST usar os mesmos limites de hoje, calculados nessa face. Mudar o afastamento de um elemento MUST NOT mudar o afastamento dos outros.
- **FR-017**: Ao mudar formato ou medidas da face, ou o tamanho de um elemento, a ferramenta MUST conservar o deslocamento em relação ao centro e MUST trazê-lo para dentro até o elemento caber. Se ele só couber no centro, MUST voltar ao centro.
- **FR-018**: O designer MUST poder remover o elemento selecionado. Os demais MUST conservar lugar, tamanho e ordem. Uma face sem elementos MUST permanecer sem marcação.
- **FR-019**: Onde os elementos da mesma face se cruzam, o detalhe MUST usar o estilo e a altura dessa face, uma vez só. A vista de cima MUST mostrar todos os elementos, com o mais recente por cima no cruzamento.
- **FR-020**: A exportação da peça MUST ficar bloqueada se qualquer elemento de qualquer face estiver inválido. A mensagem MUST nomear a face e o elemento. Uma face sem elementos MUST permitir a exportação quando o restante da peça estiver válido.
- **FR-021**: Cada código que puder ser exportado MUST ter a sua referência plana em SVG e em PNG, identificada pela face e pelo elemento.
- **FR-022**: A verificação de um código MUST usar o tamanho daquele elemento, a área em que ele cabe inteiro, o estilo da face e as cores da peça. Os bloqueios e o aviso de margem compacta continuam os já em vigor, aplicados àquele elemento.
- **FR-023**: A ferramenta MUST continuar no computador do designer. Fechar ou recarregar MUST descartar elementos e posições junto com a peça.
- **FR-024**: Enquanto a pré-visualização tridimensional não está pronta, o download MUST NOT gerar arquivo. Cada download MUST refletir as posições confirmadas no momento do clique.

### Key Entities

- **Peça**: Formato, largura, altura, espessura, cores, modo espelho, face principal e face oposta. O contorno externo é o limite de qualquer elemento.
- **Face**: Lado da peça, lista ordenada de zero a seis elementos, anel, estilo do detalhe e altura do detalhe.
- **Elemento**: Texto, ícone, código ou desenho, com o próprio afastamento e a própria posição. A posição é a distância ao centro da face. O padrão é o centro.
- **Janela de posicionamento**: Vista de cima da face escolhida, usada para arrastar, centralizar, confirmar ou descartar. Não substitui a pré-visualização tridimensional.
- **Verificação do elemento**: Resultado do código, do emoji ou do desenho daquele elemento, com motivo e, quando couber, aviso e tamanho mínimo sugerido.
- **Arquivo exportado**: Modelo sólido da peça, modelo em duas cores, ou referência plana de um código. Cada arquivo usa as posições confirmadas no momento do download.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer tira a marcação única do centro, confirma um lugar junto à borda e reconhece esse lugar na pré-visualização e no modelo baixado em menos de 1 minuto na primeira tentativa.
- **SC-002**: Em uma lista de verificação com texto, ícone, código e desenho deixados no centro, 100% coincidem com a marcação centralizada que a ferramenta produz hoje para o mesmo conteúdo e o mesmo tamanho de face.
- **SC-003**: Em 20 arrastes confirmados de ícone, código ou desenho que cabem na face, 100% permanecem inteiros dentro do contorno, inclusive junto à borda e depois de reduzir a face.
- **SC-004**: Com o modo espelho desligado, em 10 peças, mudar a posição de uma face deixa a outra face intacta em 100% dos casos.
- **SC-005**: Com o modo espelho ligado, em 10 peças, a face oposta mostra os mesmos elementos, nos mesmos lugares em relação ao centro, com texto e código legíveis pelo lado de fora, em 100% dos casos.
- **SC-006**: Um designer adiciona um segundo desenho, separa os dois na face e baixa o modelo em menos de 3 minutos. O arquivo mostra as duas marcas separadas.
- **SC-007**: 100% das peças com algum elemento inválido ficam sem download até a correção, e a mensagem nomeia a face e o elemento.
- **SC-008**: Cancelar a janela, ou baixar a peça no meio de um arraste ainda não confirmado, preserva a última posição confirmada em 100% dos casos.
- **SC-009**: Durante a criação e a exportação, nenhum desenho, credencial de rede ou arquivo precisa sair do computador do designer.

## Assumptions

- O público continua sendo uma pessoa só, no navegador do próprio computador, desenhando fichas, moedas e tokens. Não há conta, projeto salvo nem várias peças na mesma mesa. Posições duram a sessão, como o restante da peça.
- Esta versão parte da peça de duas faces, com modo espelho, anel e estilo por face, e da face com largura e altura independentes. O contorno externo dessa face é o limite do arraste.
- A face passa a ter uma lista de elementos. Um único elemento no centro reproduz o conteúdo único de hoje. A face oposta inicial, sem elementos e sem anel, continua lisa.
- O afastamento deixa de ser um só para a face e passa a ser de cada elemento, com os mesmos limites de hoje. Com um único elemento, o controle tem o mesmo efeito visual de hoje. Largura e recuo do anel continuam da face.
- O novo elemento nasce como texto vazio e centralizado, para o designer escolher em seguida o tipo e o conteúdo. Texto vazio não marca a face.
- A ordem de adição define qual elemento aparece por cima na vista de cima. Não há comando separado para reordenar. No modelo, o cruzamento usa uma única altura de detalhe, a da face.
- O anel não bloqueia o lugar da marcação. Uma marcação pode cobrir parte do anel, desde que fique dentro do contorno externo.
- A posição guardada é a distância ao centro da face, a mesma quando a face é olhada por fora. No modo espelho, o outro lado recebe essa mesma distância, com a leitura correta.
- O teto de seis elementos por face cabe numa ficha de mesa e mantém a lista e a verificação compreensíveis. Cada elemento tem a própria cota de texto, código e desenho.
- A janela só posiciona. Não gira o elemento, não muda o tamanho pelo arraste e não recebe a posição digitada em números. O tamanho continua no afastamento de cada elemento.
- Formato, medidas, espessura, cores, anel e estilo da face ficam como já estão. A borda da peça não vira uma terceira superfície decorável. Posicionar o anel, girar elementos e gravar a peça para outra sessão ficam fora desta versão.
