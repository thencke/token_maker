# Feature Specification: Redimensionar os elementos da ficha

**Feature Branch**: `006-resize-face-elements`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Agora que temos a opção de reposicionar precisamos também da opção de redimensionar os elementos da ficha, assim podemos criar textos menores, símbolos maiores etc. Ao selecionar um dos elementos na janela de posicionamento, aparece um quadrado ao redor dos limites do elemento, com alças que o designer arrasta para mudar a altura, a largura, ou as duas ao mesmo tempo na diagonal."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mudar o tamanho de um elemento (Priority: P1)

O designer abre a janela em que já reposiciona a ficha, seleciona um texto, um ícone, um código ou um desenho e vê uma moldura em volta dele. Arrasta uma alça para deixá-lo menor ou maior e confirma. A pré-visualização e o arquivo baixado mostram esse novo tamanho.

**Why this priority**: O reposicionamento já existe. O pedido novo é poder ter um texto pequeno e um símbolo grande na mesma face, em vez de aceitar o tamanho único que o afastamento produz.

**Independent Test**: Na ficha inicial, abrir Reposicionar, selecionar o "+10", arrastar a alça da direita para encolher a largura, confirmar e baixar o modelo. O texto fica mais estreito e continua inteiro dentro do contorno.

**Acceptance Scenarios**:

1. **Given** a janela de posicionamento aberta e uma face com um elemento visível, **When** o designer seleciona esse elemento, **Then** uma moldura retangular envolve os limites atuais do desenho e oferece uma alça no meio de cada lado e uma alça em cada canto.
2. **Given** a moldura visível, **When** o designer arrasta a alça da esquerda ou da direita, **Then** só a largura muda, a altura permanece e o lado oposto fica no mesmo lugar da face.
3. **Given** a moldura visível, **When** o designer arrasta a alça de cima ou de baixo, **Then** só a altura muda, a largura permanece e o lado oposto fica no mesmo lugar da face.
4. **Given** a moldura visível, **When** o designer arrasta uma alça de canto, **Then** largura e altura mudam juntas, seguindo o ponteiro, e o canto oposto fica no mesmo lugar da face.
5. **Given** a moldura visível, **When** o designer arrasta uma alça de canto com Shift pressionado, **Then** largura e altura mudam pelo mesmo fator e a proporção do início do gesto permanece. Sem Shift, o canto seguinte volta a mudar os dois lados livremente.
6. **Given** um tamanho arrastado e ainda não confirmado, **When** o designer olha a pré-visualização tridimensional ou baixa um arquivo, **Then** a peça continua no último tamanho confirmado. Sem um redimensionamento anterior, esse tamanho é o produzido pelo afastamento atual.
7. **Given** um arraste de tamanho ainda não confirmado, **When** o designer cancela ou fecha a janela sem confirmar, **Then** o tamanho e o lugar voltam ao que estava confirmado antes dessa abertura.
8. **Given** um novo tamanho dentro do contorno, **When** o designer confirma, **Then** a janela fecha e a pré-visualização tridimensional e os arquivos baixados mostram o elemento nesse tamanho e no lugar resultante.
9. **Given** um elemento que ainda não foi redimensionado, **When** o designer não mexe nas alças, **Then** o tamanho continua o mesmo que o afastamento desse elemento produz hoje.

---

### User Story 2 - Respeitar o contorno e o tamanho mínimo (Priority: P2)

O designer pode encolher um texto que hoje passa da borda até ele caber, e pode aumentar um símbolo até encostar no contorno. A alça para antes de o desenho sair da face ou sumir.

**Why this priority**: Mudar o tamanho só é útil se o resultado continuar imprimível dentro da ficha. O limite e o mínimo evitam uma marcação invisível ou cortada pela borda.

**Independent Test**: Aumentar um ícone até a alça parar no contorno externo. Encolher um texto longo até ele caber inteiro. Confirmar e ver os dois inteiros na peça, nenhum menor que 1 mm no lado alterado.

**Acceptance Scenarios**:

1. **Given** uma alça arrastada para fora, **When** o próximo passo deixaria qualquer parte do elemento fora do contorno externo, **Then** a alça para e o elemento permanece inteiro dentro da face.
2. **Given** uma alça arrastada para encolher, **When** o lado alterado chegaria a menos de 1 mm, **Then** esse lado fica em 1 mm e o outro lado, se não estiver sendo arrastado, não muda.
3. **Given** um texto que, no tamanho atual, já ultrapassa o contorno, **When** o designer o encolhe até caber por inteiro e confirma, **Then** o texto passa a poder ser movido, como qualquer elemento que cabe na face.
4. **Given** um código válido que o designer encolhe abaixo do tamanho legível, **When** ele confirma, **Then** a peça não é baixada e a mensagem nomeia a face e o elemento. Aumentar o código de novo pode liberar a exportação, se o restante da peça for válido.
5. **Given** formato, largura ou altura da face menores, **When** o tamanho confirmado deixaria de caber, **Then** o elemento é reduzido até caber, sem sair do contorno e sem ficar abaixo de 1 mm no lado que ainda couber.

---

### User Story 3 - Dar um tamanho a cada elemento e a cada face (Priority: P3)

O designer deixa o texto baixo e largo e o símbolo alto e estreito na mesma face. A outra face guarda outros tamanhos. Com o espelho ligado, o tamanho de um lado acompanha o outro.

**Why this priority**: A moldura de um elemento já entrega o pedido principal. Tamanhos independentes e o espelho completam a peça de duas faces que já existe.

**Independent Test**: Dois elementos na face principal, um encolhido só na altura e outro aumentado nas duas dimensões. Confirmar. Com o espelho desligado, repetir só na face oposta e ver a principal intacta. Ligar o espelho, redimensionar e ver os dois lados iguais.

**Acceptance Scenarios**:

1. **Given** dois elementos na mesma face, **When** o designer seleciona um deles, **Then** a moldura envolve só esse elemento, e arrastar uma alça não muda o tamanho do outro.
2. **Given** o modo espelho desligado, **When** o designer confirma um tamanho só na face oposta, **Then** os elementos da face principal permanecem com o tamanho e o lugar que tinham.
3. **Given** o modo espelho ligado, **When** o designer arrasta uma alça e confirma, **Then** o elemento correspondente da outra face fica com a mesma largura e a mesma altura, no mesmo lugar em relação ao centro, com texto e código legíveis por fora.
4. **Given** um elemento já redimensionado com largura diferente da altura, **When** o designer altera o afastamento desse elemento, **Then** o tamanho volta a ser o uniforme produzido por esse afastamento, como antes de qualquer alça.
5. **Given** o modo espelho ligado, **When** o designer adiciona um elemento, **Then** a face oposta recebe esse elemento no tamanho inicial do afastamento, e um redimensionamento posterior continua valendo para os dois lados.

---

### Edge Cases

- Texto, ícone, código e desenho usam a mesma moldura. O tipo não ganha um jeito diferente de redimensionar.
- Elemento sem desenho, como texto vazio, não mostra moldura nem alças.
- A moldura de um elemento não aparece nos outros. Trocar a seleção move a moldura.
- Arrastar o corpo do elemento continua mudando só o lugar, como hoje. As alças mudam o tamanho. O lado ou canto oposto à alça não se desloca durante o redimensionamento.
- A alça de canto muda largura e altura no mesmo gesto, sem preservar a proporção anterior. Com Shift pressionado, essa alça mantém a proporção do início do gesto. As alças do meio mudam um só lado, também com Shift.
- Largura e altura confirmadas ficam no mínimo em 1 mm e inteiras dentro do contorno externo. O anel não cria uma segunda cerca.
- Encolher ou aumentar não gira o elemento.
- Um redimensionamento não confirmado não entra na pré-visualização tridimensional nem nos arquivos. Cancelar descarta tamanho e lugar mexidos nessa abertura. Confirmar grava os dois.
- Mudar o afastamento depois de um tamanho personalizado substitui esse tamanho pelo tamanho uniforme daquele afastamento. Mudar o afastamento de um elemento não altera o tamanho dos outros.
- O módulo de um código usa o tamanho confirmado daquele elemento. O lugar não encolhe o símbolo para fazê-lo caber.
- Onde dois elementos se cruzam, o detalhe continua o da face, numa só altura. O tamanho de cada um permanece o confirmado.
- Fechar ou recarregar a ferramenta descarta tamanhos e lugares, junto com o restante da peça.
- Ligar o espelho copia os tamanhos da face principal. Desligar o espelho conserva a cópia e não recupera o tamanho anterior da face oposta.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Na janela de posicionamento, o elemento selecionado MUST mostrar uma moldura retangular nos limites atuais do desenho, com uma alça no meio de cada lado e uma alça em cada canto.
- **FR-002**: Arrastar a alça esquerda ou direita MUST alterar só a largura. Arrastar a alça superior ou inferior MUST alterar só a altura. O lado oposto MUST permanecer no mesmo lugar da face.
- **FR-003**: Arrastar uma alça de canto MUST alterar largura e altura no mesmo gesto, seguindo o ponteiro, sem obrigar a proporção anterior. Com Shift pressionado, a mesma alça MUST manter a proporção que o elemento tem no início do gesto. O canto oposto MUST permanecer no mesmo lugar da face.
- **FR-004**: O elemento MUST permanecer inteiro dentro do contorno externo. A alça MUST parar quando o próximo passo deixaria uma parte de fora. Cada lado alterado MUST ficar com pelo menos 1 mm.
- **FR-005**: Confirmar MUST gravar o tamanho e o lugar resultantes e MUST atualizar a pré-visualização tridimensional e os arquivos baixados. Cancelar ou fechar sem confirmar MUST descartar o tamanho e o lugar arrastados nessa abertura.
- **FR-006**: Antes da confirmação, a pré-visualização tridimensional e os downloads MUST continuar no último tamanho e lugar confirmados.
- **FR-007**: Enquanto o designer não confirmar um redimensionamento, o tamanho MUST ser o produzido pelo afastamento daquele elemento, com o mesmo resultado visual de hoje.
- **FR-008**: Alterar o afastamento de um elemento MUST substituir um tamanho personalizado pelo tamanho uniforme daquele afastamento e MUST NOT alterar o tamanho dos outros elementos.
- **FR-009**: Redimensionar um elemento MUST NOT alterar o tamanho dos demais elementos da face. A moldura MUST acompanhar só o elemento selecionado.
- **FR-010**: Com o modo espelho desligado, um tamanho confirmado numa face MUST NOT alterar a outra face.
- **FR-011**: Com o modo espelho ligado, a largura e a altura confirmadas MUST ser aplicadas ao elemento correspondente da outra face, com texto e código legíveis pelo lado de fora.
- **FR-012**: Um texto que passava do contorno e foi encolhido até caber MUST voltar a poder ser movido dentro da face. Um código que ficar pequeno demais MUST continuar bloqueando a exportação, com a mensagem nomeando a face e o elemento.
- **FR-013**: Ao mudar formato ou medidas da face, a ferramenta MUST reduzir o tamanho confirmado até o elemento caber no novo contorno, sem descer abaixo de 1 mm no lado que ainda couber.
- **FR-014**: A ferramenta MUST continuar no computador do designer. Fechar ou recarregar MUST descartar tamanhos e lugares junto com a peça.

### Key Entities

- **Elemento**: Texto, ícone, código ou desenho, com lugar na face e tamanho próprio. O tamanho tem largura e altura. Antes de um redimensionamento confirmado, esse tamanho é o do afastamento.
- **Moldura**: Retângulo em volta do elemento selecionado, com oito alças. Some quando outro elemento é selecionado ou quando o elemento não tem desenho.
- **Janela de posicionamento**: A mesma vista de cima já usada para mover. Passa a também redimensionar. O sólido da peça só muda ao confirmar.
- **Afastamento**: Controle numérico já existente de cada elemento. Quando é editado, define de novo um tamanho uniforme e substitui o tamanho feito pelas alças.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer encolhe o texto inicial e confirma em menos de 1 minuto. A pré-visualização e o modelo baixado mostram o texto mais estreito, inteiro dentro da face.
- **SC-002**: Em 10 gestos de alça lateral, 100% mudam só a dimensão daquele lado. Em 10 gestos de canto, 100% mudam largura e altura no mesmo gesto, com o canto oposto parado.
- **SC-003**: Em uma lista de elementos que não foram redimensionados, 100% coincidem com o tamanho que o afastamento produz hoje.
- **SC-004**: Em 20 redimensionamentos confirmados, 100% permanecem inteiros no contorno e com cada lado alterado de pelo menos 1 mm.
- **SC-005**: Com o espelho desligado, em 10 peças, redimensionar uma face deixa a outra face com o mesmo tamanho em 100% dos casos.
- **SC-006**: Com o espelho ligado, em 10 peças, a face oposta mostra a mesma largura e a mesma altura do elemento movido, com texto e código legíveis por fora, em 100% dos casos.
- **SC-007**: Cancelar a janela, ou baixar a peça no meio de um redimensionamento ainda não confirmado, preserva o último tamanho confirmado em 100% dos casos.
- **SC-008**: 100% das peças cujo código ficou pequeno demais permanecem sem download até a correção, e a mensagem nomeia a face e o elemento.

## Assumptions

- O público continua sendo uma pessoa só, no navegador do próprio computador. Tamanhos duram a sessão, como o lugar e o restante da peça.
- Esta versão parte da janela de posicionamento já existente, com até seis elementos por face, lugar independente e modo espelho. A moldura entra nessa mesma janela.
- O tamanho personalizado é a largura e a altura do desenho na face. O afastamento continua sendo o jeito numérico de definir um tamanho uniforme. Editar o afastamento substitui o que as alças tinham gravado.
- A alça de canto não trava a proporção, exceto enquanto Shift está pressionado. Quem quiser mudar só um lado usa a alça do meio.
- O mínimo de 1 mm deixa a marca visível numa ficha de mesa. A verificação do código continua podendo bloquear um símbolo menor do que isso permite ler.
- A moldura usa os limites do desenho, não a face inteira. Texto vazio e desenho vazio não ganham moldura.
- Girar o elemento, digitar largura e altura na janela e redimensionar o anel ficam fora desta versão. A proporção só trava enquanto Shift está pressionado numa alça de canto.
