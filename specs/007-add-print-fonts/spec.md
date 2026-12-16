# Feature Specification: Mais fontes para impressão

**Feature Branch**: `007-add-print-fonts`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Mais opções de fonte além das existentes. Precisamos de mais opções de fonte, precisam ser fontes que funcionem bem para impressão 3D com diversos estilos. Além dessas, seria interessante poder usar fontes de Google Fonts de forma dinâmica."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Escolher um estilo novo de letra (Priority: P1)

O designer abre um elemento de texto e encontra, além das seis fontes de hoje, oito estilos novos com aparências bem diferentes. Escolhe um, vê a letra mudar na pré-visualização e baixa a peça com essa mesma letra.

**Why this priority**: O pedido é ter mais opções de letra, com estilos variados, no mesmo lugar em que a fonte já se escolhe.

**Independent Test**: Na ficha inicial, trocar a fonte do "+10" para cada uma das oito opções novas. A pré-visualização muda de estilo a cada troca. O arquivo baixado do último estilo mostra essa letra, e as seis fontes atuais continuam na lista.

**Acceptance Scenarios**:

1. **Given** um elemento de texto, **When** o designer abre a lista de fontes, **Then** aparecem as seis opções atuais, com os mesmos nomes e na mesma ordem de hoje, e em seguida as oito novas: Sans pesada, Condensada, Monoespaçada, Serifada, Gótica, Estêncil, Bloco e Futurista.
2. **Given** a lista aberta, **When** o designer olha uma opção, **Then** vê o nome e uma amostra "Aa1" desenhada naquele estilo.
3. **Given** o texto "+10" na Sans suave, **When** o designer escolhe Sans pesada, **Then** a pré-visualização passa a mostrar o mesmo texto com traço bem mais grosso e letras geométricas, antes de qualquer download.
4. **Given** uma fonte nova confirmada na face, **When** o designer baixa a peça, **Then** o modelo sólido usa essa mesma letra, no relevo ou no nível que o estilo do detalhe já define.
5. **Given** uma ficha que usa uma das seis fontes atuais, **When** o designer muda tamanho, formato, anel ou outro elemento sem trocar a fonte, **Then** a letra desse texto permanece a de hoje.

---

### User Story 2 - Ler a letra depois de impressa (Priority: P2)

O designer usa as fontes novas em fichas pequenas, com acentos e números, e a marcação continua legível: o traço não some, o miolo das letras não fecha e um estilo não se confunde com outro.

**Why this priority**: Variedade só serve se a letra sobreviver à impressão. As fontes atuais já cobrem alguns estilos; as novas precisam nascer próprias para relevo e gravação.

**Independent Test**: Gerar "Ação +10" a 6 mm de altura de letra em cada fonte nova, em relevo e em nível. Em todos os casos o traço fica com pelo menos 0,4 mm, o vão interno de letras como A, O, 8 e 0 fica com pelo menos 0,5 mm, e os quatorze estilos continuam distinguíveis entre si.

**Acceptance Scenarios**:

1. **Given** qualquer fonte nova e o texto "Ação +10" com 6 mm de altura de letra maiúscula, **When** a face é vista na escala de impressão, **Then** nenhuma parte do traço fica mais fina que 0,4 mm.
2. **Given** a mesma altura, **When** o texto inclui A, a, O, o, 8, 0 e e, **Then** cada vão interno permanece aberto com pelo menos 0,5 mm no menor sentido.
3. **Given** a mesma altura, **When** duas letras vizinhas são comparadas, **Then** o espaço entre elas permanece visível e as letras não se fundem num bloco só.
4. **Given** a fonte Estêncil, **When** uma letra se parte em ilhas separadas, **Then** cada ilha tem pelo menos 0,8 mm de largura e 0,8 mm de altura, e cada corte do estêncil tem pelo menos 0,4 mm.
5. **Given** a fonte Bloco, **When** o designer a compara com a Matriz de pontos no mesmo texto, **Then** o Bloco forma letras de quadrados grandes e contínuos onde o desenho liga os blocos, e a Matriz de pontos continua com marcas separadas.
6. **Given** as oito fontes novas e as seis atuais no texto "Ação +10", **When** alguém compara as quatorze amostras lado a lado, **Then** cada uma tem uma silhueta própria: pesada, estreita, de largura igual, com serifa, gótica, recortada, em blocos ou futurista, sem repetir Lobster, Luckiest Guy, Margarine, Uncial Antiqua, Sans suave ou Matriz de pontos.
7. **Given** uma fonte nova, **When** o designer escreve letras maiúsculas e minúsculas, dígitos, espaço e os sinais + − = / # . , ! ? :, além de á à â ã é ê í ó ô õ ú ü ç e as maiúsculas correspondentes, **Then** cada um desses caracteres aparece naquele estilo.

---

### User Story 3 - Usar a fonte em cada texto e em cada face (Priority: P3)

O designer coloca a Gótica num título e a Monoespaçada num placar da mesma face. A outra face pode usar outra fonte. Com o espelho ligado, a fonte de um lado acompanha a do outro.

**Why this priority**: A escolha de fonte já é por elemento. As opções novas entram nesse comportamento, em vez de virar um estilo único da ficha inteira.

**Independent Test**: Dois textos na face principal, um em Gótica e outro em Monoespaçada. Com o espelho desligado, a face oposta fica em Sans pesada. Ligar o espelho e trocar a fonte principal faz a oposta repetir essa fonte, com o texto legível por fora.

**Acceptance Scenarios**:

1. **Given** dois elementos de texto na mesma face, **When** o designer escolhe fontes diferentes, **Then** cada texto guarda a própria fonte e a pré-visualização mostra os dois estilos ao mesmo tempo.
2. **Given** o modo espelho desligado, **When** o designer troca a fonte só na face oposta, **Then** os textos da face principal permanecem na fonte que tinham.
3. **Given** o modo espelho ligado, **When** o designer escolhe uma fonte nova na face principal, **Then** o texto correspondente da outra face usa a mesma fonte, legível por fora.
4. **Given** uma fonte nova, **When** o designer quebra o texto em espaços, muda o afastamento, move ou redimensiona o elemento, **Then** a letra continua a fonte escolhida e o encaixe na face segue as regras que já valem para texto.
5. **Given** um caractere fora do conjunto garantido na história 2, **When** a fonte nova não traz esse caractere, **Then** esse caractere aparece no desenho da Sans suave e o restante da palavra permanece na fonte escolhida.

---

### User Story 4 - Buscar uma fonte no Google Fonts (Priority: P2)

O designer procura pelo nome uma família do catálogo do Google Fonts, escolhe um dos estilos que essa família publica e vê o texto da ficha naquela letra. A pré-visualização e o arquivo baixado acompanham a escolha. Se o traço ficar fino para impressão, a ferramenta avisa e ainda assim permite baixar.

**Why this priority**: As quatorze fontes cobrem estilos prontos para impressão. O catálogo dinâmico abre o restante das famílias publicadas, sem gravar todas elas na ferramenta.

**Independent Test**: Com conexão, buscar "Oswald", escolher Bold, ver "Ação +10" nessa letra na pré-visualização e no arquivo baixado. Buscar um nome inexistente mostra lista vazia. Sem conexão, a fonte atual permanece e uma mensagem diz que o catálogo não pôde ser consultado.

**Acceptance Scenarios**:

1. **Given** um elemento de texto, **When** o designer procura uma fonte, **Then** pode digitar um nome e também escolher uma das quatorze fontes da lista fixa.
2. **Given** pelo menos 2 caracteres no campo de busca, **When** a consulta termina, **Then** aparecem até 20 famílias do Google Fonts cujo nome contém esse texto, primeiro as que começam por ele, cada uma com o nome e a amostra "Aa1".
3. **Given** menos de 2 caracteres, **When** o designer olha a busca, **Then** nenhuma família é listada e a fonte já escolhida no elemento permanece.
4. **Given** uma família nos resultados, **When** o designer a seleciona, **Then** escolhe um dos estilos que essa família publica, entre os pesos e entre o desenho em pé ou itálico oferecidos. O estilo inicial é Regular em pé; se esse estilo não existir, entra o primeiro estilo publicado.
5. **Given** uma família e um estilo escolhidos, **When** o carregamento termina, **Then** a pré-visualização daquele elemento usa essa letra e o arquivo baixado usa a mesma letra.
6. **Given** uma fonte do Google Fonts já aplicada, **When** o designer escolhe uma das quatorze fontes da lista, **Then** o elemento passa a usar só essa fonte da lista.
7. **Given** a busca ou o carregamento não conclui, **When** o designer continua na ficha, **Then** a letra anterior permanece e uma mensagem diz que a fonte não pôde ser obtida.
8. **Given** a letra do Google Fonts, no tamanho atual do elemento, com traço mais fino que 0,4 mm ou com vão interno mais estreito que 0,5 mm, **When** o designer olha o elemento, **Then** um aviso nomeia a face e o elemento, e a pré-visualização e o download continuam disponíveis.
9. **Given** dois elementos de texto, **When** cada um usa uma família diferente do Google Fonts, **Then** a pré-visualização mostra as duas letras ao mesmo tempo.
10. **Given** o modo espelho ligado e uma família escolhida na face principal, **When** o carregamento termina, **Then** o texto correspondente da outra face usa a mesma família e o mesmo estilo, legível por fora.

---

### Edge Cases

- Texto vazio não desenha letra, em qualquer fonte.
- Trocar a fonte não altera ícone, código, desenho, anel, formato nem cores.
- Relevo e nível usam o mesmo desenho de letra; muda só a maneira como o detalhe se une à base, como hoje.
- A amostra "Aa1" da lista usa o estilo da opção mesmo quando o texto da ficha está vazio.
- Uma fonte nova com traço grosso ainda cabe na face pelas mesmas regras de afastamento, quebra em espaços e redimensionamento já existentes.
- Acentos e cedilha ocupam a própria letra, sem deslocar o caractere seguinte para cima dela.
- A Estêncil pode separar uma letra em ilhas; essas ilhas continuam parte do mesmo elemento e respeitam o tamanho mínimo da história 2.
- O Bloco não substitui a Matriz de pontos. As duas permanecem escolhíveis.
- Peças que já usam uma das seis fontes atuais abrem com essa fonte selecionada.
- Uma busca nova substitui os resultados da busca anterior ainda em andamento.
- Nome sem famílias correspondentes mostra a lista de resultados vazia e mantém a fonte do elemento.
- Uma família do Google Fonts com o mesmo nome de uma fonte da lista continua sendo uma escolha à parte. A entrada da lista fixa permanece.
- Enquanto a família carrega, o elemento continua na letra anterior.
- Caractere que a família do Google Fonts não desenha aparece na Sans suave, e o restante do texto fica na família escolhida.
- O aviso de traço fino aparece de novo se o redimensionamento deixar a letra abaixo dos mínimos. Some quando o tamanho volta a respeitar traço e vão.
- As oito fontes da lista fixa seguem os mínimos da história 2 e não dependem desse aviso.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A lista de fontes de um elemento de texto MUST manter Sans suave, Matriz de pontos, Lobster, Luckiest Guy, Margarine e Uncial Antiqua, com os nomes e a ordem atuais, e MUST acrescentar em seguida Sans pesada, Condensada, Monoespaçada, Serifada, Gótica, Estêncil, Bloco e Futurista.
- **FR-002**: Cada item da lista MUST mostrar o nome da fonte e a amostra "Aa1" desenhada naquele estilo.
- **FR-003**: Ao escolher uma fonte, a pré-visualização MUST atualizar a letra daquele elemento antes do download, e o arquivo baixado MUST usar a mesma letra.
- **FR-004**: Cada elemento de texto MUST guardar a própria fonte. Dois textos da mesma face MAY usar fontes diferentes.
- **FR-005**: Com o espelho desligado, a fonte da face oposta MUST permanecer independente. Com o espelho ligado, a face oposta MUST repetir a fonte do texto correspondente, legível por fora.
- **FR-006**: As oito fontes novas MUST cobrir letras A–Z e a–z, dígitos 0–9, espaço, os sinais + − = / # . , ! ? : e os caracteres acentuados á à â ã é ê í ó ô õ ú ü ç Á À Â Ã É Ê Í Ó Ô Õ Ú Ü Ç, cada um reconhecível no próprio estilo.
- **FR-007**: Com 6 mm de altura de letra maiúscula, cada fonte nova MUST manter traço de pelo menos 0,4 mm, vão interno de pelo menos 0,5 mm nas letras que têm furo, e separação visível entre letras vizinhas.
- **FR-008**: Na Estêncil, à mesma altura, cada ilha separada MUST ter pelo menos 0,8 mm por 0,8 mm e cada corte MUST ter pelo menos 0,4 mm.
- **FR-009**: As oito fontes novas MUST ser distinguíveis entre si e das seis fontes atuais no texto "Ação +10".
- **FR-010**: Um caractere fora do conjunto do FR-006 que a fonte nova não desenhe MUST aparecer no desenho da Sans suave, sem omitir o caractere e sem trocar o restante do texto de fonte.
- **FR-011**: Quebra em espaços, afastamento, posição, tamanho do elemento, relevo e nível MUST continuar valendo para as fontes novas como já valem para as atuais.
- **FR-012**: Trocar outros ajustes da ficha MUST preservar a fonte já escolhida, inclusive uma das seis fontes atuais.
- **FR-013**: Cada elemento de texto MUST permitir buscar famílias no catálogo do Google Fonts pelo nome, além da lista fixa de 14 fontes.
- **FR-014**: Com 2 ou mais caracteres, a busca MUST listar até 20 famílias cujo nome contém o texto, com as que começam por ele primeiro, cada uma com nome e amostra "Aa1". Com menos de 2 caracteres, MUST listar nenhuma família.
- **FR-015**: Ao escolher uma família, o designer MUST poder escolher um estilo publicado por ela, entre os pesos e entre o desenho em pé ou itálico. O estilo inicial MUST ser Regular em pé, ou o primeiro estilo publicado quando Regular em pé não existir.
- **FR-016**: Depois do carregamento, a pré-visualização e o arquivo baixado MUST usar a família e o estilo escolhidos naquele elemento.
- **FR-017**: Se a busca ou o carregamento não concluir, a letra anterior MUST permanecer e uma mensagem MUST informar que a fonte não pôde ser obtida.
- **FR-018**: Escolher uma fonte da lista fixa MUST substituir, naquele elemento, a família do Google Fonts.
- **FR-019**: Quando a letra do Google Fonts, no tamanho atual do elemento, tiver traço mais fino que 0,4 mm ou vão interno mais estreito que 0,5 mm, a ferramenta MUST avisar nomeando a face e o elemento, e MUST manter pré-visualização e download disponíveis.
- **FR-020**: Família e estilo do Google Fonts MUST valer por elemento. Com o espelho ligado, a face oposta MUST repetir a mesma família e o mesmo estilo, legíveis por fora. Um caractere ausente nessa família MUST aparecer no desenho da Sans suave.

### Key Entities

- **Fonte de texto**: opção nomeada de letra aplicada a um elemento de texto. É uma das 14 fontes da lista ou uma família do Google Fonts com um estilo publicado por ela. Tem nome visível e amostra "Aa1".
- **Elemento de texto**: trecho escrito de uma face. Guarda o texto e exatamente uma fonte. Faces e elementos diferentes podem divergir, salvo quando o espelho copia a escolha.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A lista de um elemento de texto oferece 14 fontes: as 6 atuais mais as 8 novas, e o designer seleciona qualquer uma delas numa única escolha.
- **SC-002**: Depois da troca, a pré-visualização mostra o novo estilo antes do download, e o modelo baixado coincide com essa letra.
- **SC-003**: Em "Ação +10" a 6 mm de altura, as 8 fontes novas mantêm traço de pelo menos 0,4 mm e vãos internos de pelo menos 0,5 mm, tanto em relevo quanto em nível.
- **SC-004**: Numa comparação lado a lado do mesmo texto, uma pessoa distingue as 14 fontes sem consultar o nome da opção.
- **SC-005**: Os caracteres garantidos aparecem nas 8 fontes novas; nenhum fica em branco. Um caractere fora desse conjunto ainda aparece na peça.
- **SC-006**: Uma ficha que já usa uma das 6 fontes atuais conserva essa letra enquanto o designer edita outros parâmetros.
- **SC-007**: Com o catálogo acessível, buscar um nome de família conhecido mostra essa família entre até 20 resultados, e a pré-visualização e o arquivo baixado usam o estilo escolhido.
- **SC-008**: Sem acesso ao catálogo, a letra já aplicada permanece e o designer vê a mensagem de falha sem perder o texto.
- **SC-009**: Quando a letra vinda do Google Fonts fica abaixo de 0,4 mm de traço ou 0,5 mm de vão no tamanho atual, o aviso aparece naquele elemento e o download continua possível.

## Assumptions

- O catálogo novo tem exatamente estas oito opções, nesta ordem, depois das seis atuais: Sans pesada (geométrica extra-grossa, para números e marcas pequenas), Condensada (estreita e grossa, para rótulos mais longos), Monoespaçada (mesma largura por caractere, para placares e códigos), Serifada (clássica de serifas grossas), Gótica (medieval de traço grosso, distinta da Uncial Antiqua), Estêncil (letras recortadas de traço largo), Bloco (quadrados grandes ligados, distinto da Matriz de pontos) e Futurista (display de traço contínuo e grosso).
- A altura de referência para a impressão é 6 mm na letra maiúscula. Esse tamanho representa uma marcação pequena ainda útil numa ficha de mesa.
- Os mínimos de 0,4 mm no traço, 0,5 mm no vão e 0,8 mm na ilha descrevem o resultado visto na peça, na escala em que ela será impressa.
- O conjunto garantido de caracteres é o listado no FR-006. Caracteres além dele continuam aceitos: o que a fonte nova não tiver usa o desenho da Sans suave só naquele caractere.
- Enviar um arquivo de fonte do computador, editar o contorno da letra e aplicar fonte a ícone, código ou desenho ficam fora desta versão.
- O catálogo dinâmico é o do Google Fonts. A busca consulta as famílias publicadas ali no momento do uso. As 14 fontes da lista funcionam sem essa consulta.
- A busca pede no mínimo 2 caracteres e devolve no máximo 20 famílias. O estilo inicial de uma família é Regular em pé.
- Os mínimos de traço e vão obrigam as oito fontes novas da lista. Numa família do Google Fonts eles geram aviso e não impedem o uso.
- Nomes, ordem e aparência das seis fontes atuais permanecem. A Matriz de pontos continua sendo marcas separadas.
- Espelho, duas faces, quebra de linha, afastamento, posição e tamanho do elemento já existem e passam a valer para as fontes da lista e para as famílias escolhidas no Google Fonts.
