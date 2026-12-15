# Feature Specification: Criador local de componentes de jogo

**Feature Branch**: `001-local-token-maker`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Estou utilizando esse site para criar componentes para meus jogos de tabuleiro: https://1clickmade.com/maker#token-maker. Componentes como tokens, moedas, fichas etc. O site funciona exatamente da maneira que eu preciso que funcione, porém senti falta de alguns recursos que descreverei mais tarde, por hora, vamos investigar as tecnologias que esse site usa, e planejar uma versão local igual com todos os recursos desse site. O objetivo é poder criar componentes com diversos formatos e fazer download no formato stl ou 3mf multi color."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Criar uma ficha e baixar o modelo sólido (Priority: P1)

Um designer de jogos de tabuleiro abre a ferramenta no próprio computador, escolhe o formato da peça, escreve um rótulo curto, ajusta tamanho e espessura, vê a peça em três dimensões e baixa um arquivo sólido pronto para fatiar.

**Why this priority**: Sem formato, texto, pré-visualização e download sólido, a ferramenta não substitui o fluxo atual de produzir fichas, moedas e tokens.

**Independent Test**: Com os valores iniciais, alterar o formato para hexágono, o texto para "+5" e o tamanho para 25 mm, girar a pré-visualização e baixar o STL. A peça baixada tem o contorno, o texto e as dimensões escolhidas.

**Acceptance Scenarios**:

1. **Given** a ferramenta aberta pela primeira vez, **When** o designer não altera nada, **Then** a peça inicial é um quadrado de 32 mm de lado e 3 mm de espessura, com o texto "+10" em relevo, anel decorativo ligado, cor de base cinza-escuro e cor de detalhe dourado.
2. **Given** uma peça em edição, **When** o designer escolhe círculo, triângulo, quadrado, pentágono, hexágono, heptágono ou octágono, **Then** a pré-visualização passa a usar esse contorno e as dimensões exibidas continuam coerentes com o tamanho informado.
3. **Given** o conteúdo em modo texto, **When** o designer digita até 8 caracteres entre letras, números, espaço e os sinais + − ! ?, **Then** o texto aparece centralizado na face, na fonte escolhida (sans suave ou matriz de pontos).
4. **Given** um tamanho entre 18 mm e 80 mm e uma espessura entre 1,6 mm e 8 mm, **When** o designer altera esses valores, **Then** a pré-visualização e o arquivo baixado usam esses limites, e valores fora da faixa são recusados.
5. **Given** uma peça válida, **When** o designer baixa o STL, **Then** recebe um arquivo de peça única, em milímetros, com o volume fechado da base e do detalhe, sem enviar o desenho para um serviço remoto.

---

### User Story 2 - Controlar acabamento, anel e cores (Priority: P2)

O designer ajusta o anel decorativo, a forma como o detalhe se relaciona com a face e as duas cores de filamento, e confere o resultado antes de imprimir.

**Why this priority**: O acabamento e as duas cores são o que diferencia uma ficha lisa de um componente de mesa legível e imprimível em duas cores.

**Independent Test**: Ligar e desligar o anel, comparar relevo, face nivelada e baixo-relevo, trocar as duas cores do catálogo e confirmar que a altura total e as cores da pré-visualização acompanham as escolhas.

**Acceptance Scenarios**:

1. **Given** o anel decorativo ligado, **When** o designer altera a largura do anel (mínimo 0,6 mm), o recuo do anel a partir da borda e o afastamento do conteúdo, **Then** o anel e o conteúdo permanecem dentro da face, o conteúdo é medido a partir da borda externa e os limites dos campos se ajustam ao tamanho da peça.
2. **Given** o anel desligado, **When** o designer observa a peça, **Then** não há anel e o afastamento do conteúdo continua medido a partir da borda externa.
3. **Given** um detalhe em relevo, **When** o designer escolhe a altura 0,6 mm, 0,8 mm ou 1,2 mm, **Then** o detalhe fica acima da face e a altura total mostrada soma a espessura da base com essa altura.
4. **Given** o estilo nivelado, **When** a peça é pré-visualizada, **Then** o detalhe fica embutido, rente à face, em cor diferente da base, sem aumentar a altura total além da espessura.
5. **Given** o estilo em baixo-relevo, **When** a peça é pré-visualizada, **Then** o detalhe é recortado para dentro da face.
6. **Given** o catálogo de 30 cores de filamento, **When** o designer escolhe uma cor de base e uma cor de detalhe, **Then** a pré-visualização usa essas duas cores e identifica cada cor pelo nome e pelo código visual.

---

### User Story 3 - Usar ícone, emoji ou desenho próprio (Priority: P3)

No lugar do texto, o designer coloca um símbolo pronto, um emoji ou um desenho vetorial próprio, como o ícone de um recurso do jogo.

**Why this priority**: Muitos componentes de tabuleiro se identificam por símbolo, não por texto. Esse fluxo pode ser demonstrado depois do texto, sem impedir o download de fichas com rótulo.

**Independent Test**: Trocar o conteúdo para cada ícone pronto, para um emoji e para um desenho vetorial preenchido, e baixar um modelo sólido de cada um.

**Acceptance Scenarios**:

1. **Given** o conteúdo em modo ícone, **When** o designer escolhe estrela, coração, escudo, raio, caveira ou visto, **Then** esse símbolo substitui o texto na face, com o mesmo estilo de relevo selecionado.
2. **Given** o campo de emoji, **When** o designer informa um único emoji disponível no conjunto incluído, **Then** a ferramenta converte esse emoji em geometria imprimível e o mostra no lugar do ícone.
3. **Given** um emoji vazio, múltiplo ou ausente do conjunto, **When** o designer tenta usá-lo, **Then** a exportação permanece indisponível e a mensagem explica o que corrigir.
4. **Given** um desenho vetorial de até 200 KB com no máximo 64 formas preenchidas, **When** o designer o envia, **Then** o desenho é limpo localmente, centralizado na face e pode ser exportado.
5. **Given** um arquivo que não é um desenho vetorial, que passa de 200 KB, que não tem formas preenchidas ou que tem mais de 64 formas, **When** o designer o envia, **Then** a peça não é exportada e a mensagem pede um desenho preenchido, menor ou mais simples. Texto e traços precisam ser convertidos em preenchimento antes do envio.

---

### User Story 4 - Imprimir um token com código legível (Priority: P4)

O designer coloca na ficha um código que abre um link, conecta a uma rede sem fio ou entrega um contato, confere se o código cabe e contrasta o bastante para ser lido depois de impresso, e baixa também uma referência plana do código.

**Why this priority**: O código impresso é um recurso completo do site de referência, mas a ficha com texto ou ícone já entrega valor sem ele.

**Independent Test**: Montar um código de link com cores de contraste suficiente, no estilo em relevo, confirmar que a verificação libera a exportação, baixar a peça e a referência plana, e repetir com um código pequeno demais para ver o bloqueio.

**Acceptance Scenarios**:

1. **Given** o conteúdo em modo código, **When** o designer escolhe link, rede sem fio ou contato, **Then** só os campos daquele tipo aparecem e o código da pré-visualização muda com os dados.
2. **Given** um link, **When** o endereço está vazio ou não é um endereço web válido, **Then** a exportação fica bloqueada até haver um endereço web completo. Um endereço sem esquema é tratado como endereço web seguro.
3. **Given** uma rede sem fio, **When** falta o nome da rede, ou falta a senha em uma rede protegida, **Then** a exportação fica bloqueada. Redes abertas não pedem senha. O designer pode marcar a rede como oculta. Os dados da rede permanecem no computador e entram só no código gerado ali.
4. **Given** um contato, **When** o nome está preenchido e há ao menos telefone, e-mail ou site, **Then** o código carrega um cartão de contato local. Sem nome, ou só com empresa, a exportação fica bloqueada.
5. **Given** qualquer conteúdo de código acima de 512 caracteres, **When** o designer tenta exportar, **Then** a ferramenta pede para encurtar o conteúdo.
6. **Given** uma legenda opcional de até 12 caracteres no mesmo conjunto do texto, **When** o designer a preenche, **Then** a legenda aparece na peça junto do código e o código continua com sua margem interna.
7. **Given** a verificação do código, **When** o módulo fica menor que 1,26 mm, o contraste fica abaixo de 4,5 para 1, o detalhe não é mais escuro que a base, o estilo é baixo-relevo ou os dados estão incompletos, **Then** a exportação da peça e das referências planas fica bloqueada e a verificação explica o motivo. Se o tamanho mínimo calculado ainda couber em 80 mm, o designer pode aplicá-lo em um passo.
8. **Given** a margem compacta de 2 módulos, **When** o restante da verificação passa, **Then** a exportação continua disponível e a ferramenta avisa que a margem está abaixo do padrão e precisa ser testada na câmera real. A margem padrão é de 4 módulos.
9. **Given** um código aprovado na verificação, **When** o designer baixa a referência plana, **Then** recebe um SVG e um PNG do mesmo código, com as cores de base e detalhe escolhidas.

---

### User Story 5 - Baixar a peça em duas cores (Priority: P5)

O designer baixa um único arquivo colorido em que a base e o detalhe já chegam atribuídos a dois filamentos, prontos para fatiar sem pintar o modelo à mão.

**Why this priority**: O arquivo de duas cores é o resultado que o designer quer imprimir, e depende das cores e do relevo definidos nas histórias anteriores.

**Independent Test**: Escolher base preta e detalhe dourado em uma peça com texto em relevo, baixar o 3MF de duas cores e abri-lo no fatiador de várias cores. A base e o detalhe aparecem como dois materiais, nas cores escolhidas.

**Acceptance Scenarios**:

1. **Given** uma peça com exportação liberada e duas cores escolhidas, **When** o designer baixa o 3MF, **Then** o arquivo contém a mesma geometria da pré-visualização, com a base e o detalhe separados em dois materiais.
2. **Given** esse 3MF aberto no fatiador de várias cores usado no fluxo atual, **When** o projeto carrega, **Then** os dois filamentos já correspondem às cores escolhidas e a peça pode seguir para o fatiamento sem pintura manual.
3. **Given** uma peça bloqueada pela verificação do código, por emoji inválido ou por desenho vetorial ausente, **When** o designer aciona o download do 3MF, **Then** nenhum arquivo é gerado.
4. **Given** uma falha ao montar a geometria, **When** a exportação termina, **Then** o designer vê um pedido para tentar de novo ou simplificar o desenho, e nenhum arquivo parcial é apresentado como pronto.

---

### Edge Cases

- Texto com letra acentuada, emoji no campo de texto ou símbolo fora de A–Z, a–z, 0–9, espaço, + − ! ? é recusado ou ignorado, e o campo explica o conjunto aceito.
- Tamanho, espessura, largura do anel, recuo e afastamento vazios, negativos ou além do máximo não alteram a peça para um valor inválido.
- Anel, recuo e afastamento que se cruzariam são limitados de modo que sobre área útil para o conteúdo e o anel não saia da face.
- A altura total anunciada inclui o relevo apenas quando o detalhe fica acima da face. No estilo nivelado ou em baixo-relevo, a altura anunciada é a espessura da base.
- Arrastar gira a pré-visualização e a rolagem aproxima ou afasta, sem mudar as medidas da peça.
- Enquanto a pré-visualização ou a conversão do emoji ainda não terminou, o download não produz um arquivo de uma peça incompleta.
- Dois downloads seguidos não misturam o desenho antigo com o novo: o arquivo reflete a peça visível no momento do clique.
- Um código em baixo-relevo permanece bloqueado mesmo com cores de bom contraste, porque a leitura dependeria de sombra e não da troca de filamento.
- Se o tamanho exigido para o módulo mínimo do código passar de 80 mm, a ferramenta não oferece aplicar esse tamanho e pede para encurtar o conteúdo.
- A referência plana do código usa a margem escolhida, padrão ou compacta, e fica indisponível enquanto a verificação bloqueia a exportação.
- Credenciais de rede e dados de contato não são enviados para fora do computador. Fechar ou recarregar a ferramenta descarta o desenho da sessão.
- Páginas de apresentação, guias e variações de divulgação do site de referência não fazem parte desta ferramenta.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A ferramenta MUST funcionar no computador do designer, sem conta e sem enviar desenho, credenciais ou arquivos para um serviço remoto.
- **FR-002**: A ferramenta MUST oferecer os formatos círculo, triângulo, quadrado, pentágono, hexágono, heptágono e octágono, com quadrado como formato inicial.
- **FR-003**: A ferramenta MUST permitir tamanho de 18 mm a 80 mm, em passos de 1 mm, com valor inicial de 32 mm.
- **FR-004**: A ferramenta MUST permitir espessura de 1,6 mm a 8 mm, em passos de 0,2 mm, com valor inicial de 3 mm.
- **FR-005**: A ferramenta MUST oferecer conteúdo do tipo texto, ícone, código ou desenho vetorial, com texto como tipo inicial.
- **FR-006**: No modo texto, a ferramenta MUST aceitar no máximo 8 caracteres do conjunto letras sem acento, números, espaço e os sinais + − ! ?, e MUST oferecer as fontes sans suave e matriz de pontos.
- **FR-007**: No modo ícone, a ferramenta MUST oferecer estrela, coração, escudo, raio, caveira e visto, e MUST permitir substituir o ícone por um único emoji do conjunto incluído.
- **FR-008**: A ferramenta MUST recusar emoji vazio, múltiplo ou fora do conjunto incluído, e MUST manter a exportação indisponível até haver geometria válida.
- **FR-009**: No modo desenho vetorial, a ferramenta MUST aceitar um arquivo de até 200 KB com no máximo 64 formas preenchidas, MUST processá-lo no computador do designer e MUST recusar texto ou traço que não tenha sido convertido em preenchimento.
- **FR-010**: A ferramenta MUST permitir ligar ou desligar um anel decorativo. Ligado, a largura mínima é 0,6 mm, o recuo parte de zero e o afastamento do conteúdo é medido da borda externa, sempre preservando área útil dentro da face.
- **FR-011**: A ferramenta MUST oferecer detalhe em relevo, nivelado com a face ou em baixo-relevo, com alturas de detalhe de 0,6 mm, 0,8 mm e 1,2 mm. O valor inicial é relevo de 0,8 mm.
- **FR-012**: A ferramenta MUST oferecer um catálogo de 30 cores de filamento, com nome e amostra, para a base e para o detalhe. Os valores iniciais são cinza-escuro na base e dourado no detalhe.
- **FR-013**: A ferramenta MUST mostrar uma pré-visualização tridimensional contínua, que gira ao arrastar e aproxima ao rolar, com as duas cores escolhidas e com as dimensões atuais no formato largura × profundidade × altura, em milímetros.
- **FR-014**: No modo código, a ferramenta MUST gerar um código para link web, rede sem fio ou cartão de contato, com legenda opcional de até 12 caracteres e margem interna padrão de 4 módulos ou compacta de 2 módulos.
- **FR-015**: A ferramenta MUST validar o link como endereço web, a rede sem fio conforme o tipo de proteção (protegida, antiga ou aberta, com opção de rede oculta) e o contato com nome e ao menos um meio de contato entre telefone, e-mail e site. O conteúdo codificado MUST ficar em até 512 caracteres.
- **FR-016**: A ferramenta MUST bloquear a exportação do código quando os dados estão incompletos, quando o módulo é menor que 1,26 mm, quando o contraste é menor que 4,5 para 1, quando o detalhe não é mais escuro que a base ou quando o estilo é baixo-relevo.
- **FR-017**: A ferramenta MUST avisar, sem bloquear, quando a margem compacta de 2 módulos está abaixo do padrão de leitura. Quando o tamanho mínimo calculado couber em 80 mm, a ferramenta MUST permitir aplicá-lo em um passo.
- **FR-018**: Para um código com exportação liberada, a ferramenta MUST permitir baixar um SVG e um PNG do mesmo código, nas cores escolhidas.
- **FR-019**: A ferramenta MUST permitir baixar a peça em STL, como uma peça de um material, e em 3MF de duas cores, com base e detalhe já separados.
- **FR-020**: O 3MF MUST abrir no fatiador de várias cores do fluxo atual com dois filamentos correspondentes às cores escolhidas, sem exigir pintura manual da peça.
- **FR-021**: A ferramenta MUST impedir download enquanto a peça está incompleta, o emoji é inválido, o desenho vetorial é inválido ou a verificação do código bloqueia a exportação.
- **FR-022**: A ferramenta MUST informar falha de exportação e MUST pedir para tentar de novo ou simplificar o desenho, sem entregar arquivo incompleto como se estivesse pronto.
- **FR-023**: A ferramenta MUST descartar o desenho ao fim da sessão. Não há conta, projeto salvo nem biblioteca de peças nesta versão.
- **FR-024**: A ferramenta MUST usar uma implementação própria do comportamento descrito. O site de referência define o resultado esperado para o designer e não é parte do produto local.

### Key Entities

- **Peça**: Formato, tamanho, espessura, anel, estilo do detalhe, altura do detalhe, cor de base, cor de detalhe e um único conteúdo.
- **Conteúdo**: Texto com fonte, ícone pronto, emoji, desenho vetorial ou código com legenda e margem.
- **Código imprimível**: Carga escolhida (link, rede sem fio ou contato), resultado da verificação, motivos de bloqueio, avisos e tamanho mínimo sugerido.
- **Cor de filamento**: Nome e amostra dentro do catálogo de 30 cores, usada na base ou no detalhe.
- **Arquivo exportado**: STL, 3MF de duas cores, ou referência plana do código em SVG ou PNG. Cada arquivo representa a peça visível no momento do download.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer consegue sair da peça inicial, ajustar formato, texto, tamanho e espessura, e baixar o modelo sólido em menos de 3 minutos na primeira tentativa.
- **SC-002**: Em uma revisão lado a lado, as sete formas, os quatro tipos de conteúdo, os três estilos de detalhe, o anel e as duas cores produzem uma peça reconhecível como equivalente à ferramenta de referência para o mesmo conjunto de escolhas.
- **SC-003**: Pelo menos 95% das peças com texto ou ícone, dentro dos limites desta especificação, geram um STL e um 3MF na primeira exportação, sem mensagem de falha.
- **SC-004**: 100% dos códigos que falham na verificação de módulo, contraste, ordem das cores, baixo-relevo ou dados incompletos ficam sem download até a correção.
- **SC-005**: Em um teste de leitura com câmera comum, um código exportado com verificação aprovada e margem padrão é lido com sucesso em pelo menos 9 de 10 impressões feitas no tamanho sugerido.
- **SC-006**: O 3MF abre no fatiador do fluxo atual com a base e o detalhe já atribuídos a dois filamentos, sem pintura manual, em 100% das peças aprovadas no teste de paridade.
- **SC-007**: Durante a criação e a exportação, nenhum desenho, credencial de rede ou arquivo precisa sair do computador do designer.

## Assumptions

- O público é uma pessoa só, desenhando componentes físicos para jogos de tabuleiro, como fichas, moedas e tokens. Não há papéis de permissão nem colaboração.
- "Igual ao site" significa paridade de comportamento do criador de peças, não das páginas de divulgação, guias, ofertas ou medição de audiência.
- Recursos que o designer ainda vai descrever ficam fora desta versão e entram em uma especificação posterior.
- A ferramenta local é usada no navegador do próprio computador. Não há instalador, conta nem sincronização.
- As medidas seguem os limites observados na ferramenta de referência, incluindo o módulo mínimo de 1,26 mm pensado para um bico de 0,4 mm.
- O catálogo de cores reproduz as 30 cores de filamento básicas usadas pela ferramenta de referência, com os mesmos nomes e amostras. A lista fechada fica registrada no planejamento, para o designer reconhecer as cores que já usa.
- STL e 3MF são os arquivos que o designer pede, os mesmos rótulos da ferramenta de referência. O 3MF precisa funcionar no fatiador de várias cores que o designer já usa com essa ferramenta. A compatibilidade com outros fatiadores é desejável e não é critério de aceite desta versão.
- O desenho dura só enquanto a ferramenta está aberta. Salvar projetos, duplicar peças e montar uma placa com várias peças ficam para um pedido futuro.
- A implementação é independente. Nomes, medidas e resultados visíveis podem coincidir com a ferramenta de referência; o código e os arquivos internos dela não são copiados.
- A pré-visualização pode levar um instante para aparecer. O designer vê um estado de preparação e só baixa a peça quando a geometria está pronta.
- Ícones, emoji e desenhos vetoriais ocupam a área útil deixada pelo afastamento do conteúdo e pelo anel, sem atravessar a borda da peça.
- A legenda do código usa o mesmo conjunto de caracteres do texto e não substitui a margem interna do código.
