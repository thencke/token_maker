# Feature Specification: Personalização das duas faces da ficha

**Feature Branch**: `003-dual-side-customization`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Agora que temos o básico equivalente ao app de origem, vamos incluir novas funcionalidades. O gerador de tokens/fichas atual permite apenas personalizar um dos lados da ficha, precisamos implementar uma maneira de poder personalizar também o outro lado com os mesmos parametros como texto, icone, qr, svg. Temos que ter também um modo "mirror" onde tudo o que foi definido no lado principal também é aplicado no outro lado da ficha. Permitiremos que nos lados da ficha possam ser adicionados elementos diferentes como texto de um lado, qr code do outro ou icone de um lado e svg de outro ou até mesmo svg A de um lado e svg B de outro. Parametros como inclusão de anel também devem ser independentes de lado, podemos criar uma ficha onde o anel seja colocado em apenas uma das faces/lados. Estilo de detalhes também podem ser diferentes dependendo da face, podemos ter o estilo nivelado em uma face e relevo na outra. lembrando que o modo mirror esconde todos esses ajustes finos e reaplica todas as configs de um lado no outro."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Colocar um conteúdo próprio em cada face (Priority: P1)

O designer mantém a face que já personaliza hoje e passa a escolher, no outro lado da mesma ficha, um texto, um ícone, um código ou um desenho. Os dois lados podem usar tipos diferentes, inclusive dois desenhos distintos.

**Why this priority**: A ficha de um lado só já existe. O valor novo começa quando o outro lado também leva a marca do jogo, seja ela igual em tipo ou diferente.

**Independent Test**: Com o modo espelho desligado, deixar "+10" na face principal, colocar uma estrela na face oposta, girar a pré-visualização e baixar o modelo sólido. Uma face mostra o texto e a outra mostra a estrela.

**Acceptance Scenarios**:

1. **Given** a ferramenta aberta pela primeira vez, **When** o designer não altera nada, **Then** a face principal é a ficha inicial de hoje, a face oposta é lisa, sem marcação e sem anel, o modo espelho está desligado e a altura anunciada é a mesma da ficha de uma face.
2. **Given** o modo espelho desligado, **When** a face principal fica com o texto "+5" e a face oposta fica com o ícone de estrela, **Then** ao girar a pré-visualização cada face mostra só o seu conteúdo, e o modelo sólido baixado contém os dois.
3. **Given** o modo espelho desligado, **When** a face principal fica em texto e a face oposta recebe um código válido, **Then** as duas marcações aparecem nas faces correspondentes e a referência plana desse código fica disponível identificada como a face oposta.
4. **Given** o modo espelho desligado, **When** cada face recebe um desenho vetorial diferente, dentro dos limites já aceitos, **Then** cada desenho aparece somente na sua face.
5. **Given** a face oposta lisa e a face principal válida, **When** o designer baixa a peça, **Then** o arquivo é gerado e a face oposta permanece lisa.
6. **Given** a face oposta com emoji inválido, desenho recusado ou código reprovado na verificação, **When** o designer tenta baixar a peça ou uma referência plana, **Then** nenhum arquivo é gerado e a mensagem nomeia a face oposta e o motivo, mesmo com a face principal válida.
7. **Given** um código em uma face, **When** o anel e o afastamento dessa face deixam o módulo menor que 1,26 mm, **Then** a verificação dessa face falha. O afastamento da outra face não entra nessa conta.
8. **Given** um código válido em cada face, com cargas diferentes, **When** a peça pode ser exportada, **Then** o designer baixa uma referência plana para cada face, e cada arquivo identifica a face a que pertence.
9. **Given** uma face oferece um tamanho mínimo que cabe em 80 mm, **When** o designer aplica esse tamanho, **Then** o tamanho da peça muda e as duas faces são verificadas de novo.

---

### User Story 2 - Variar anel e estilo em cada face (Priority: P2)

O designer decide, face por face, se há anel e como o detalhe se relaciona com a face. Uma ficha pode ter anel e relevo de um lado e, do outro, detalhe nivelado sem anel.

**Why this priority**: Conteúdo diferente já entrega a marca dos dois lados. Anel e estilo independentes são o que permite uma face mais sóbria e outra em relevo na mesma peça física.

**Independent Test**: Com o modo espelho desligado, ligar o anel só na face principal, usar detalhe nivelado nela e relevo de 0,8 mm na face oposta, e conferir a pré-visualização, a altura anunciada e o arquivo baixado.

**Acceptance Scenarios**:

1. **Given** o modo espelho desligado, **When** o designer liga o anel só na face principal, **Then** a face principal mostra o anel e a face oposta não mostra anel.
2. **Given** o modo espelho desligado, **When** a face principal fica nivelada e a face oposta fica em relevo de 0,8 mm, **Then** a pré-visualização e o arquivo mostram esses estilos nas faces correspondentes, e a altura anunciada soma a espessura da base com 0,8 mm.
3. **Given** as duas faces em relevo, a principal com 0,6 mm e a oposta com 1,2 mm, **When** o designer lê a altura, **Then** ela é a espessura da base mais 0,6 mm mais 1,2 mm.
4. **Given** as duas faces niveladas ou em baixo-relevo, **When** o designer lê a altura, **Then** ela é a espessura da base.
5. **Given** baixo-relevo nas duas faces, inclusive na maior altura de detalhe e na menor espessura permitida, **When** o designer baixa a peça, **Then** ela é um sólido fechado, sem um furo ligando uma face à outra.
6. **Given** uma face com anel e conteúdo, **When** o designer escolhe o estilo dessa face, **Then** o anel e o conteúdo dessa face usam o mesmo estilo e a mesma altura de detalhe, e a outra face conserva o estilo dela.
7. **Given** uma alteração de formato, tamanho, espessura ou de uma das duas cores, **When** o designer confirma o novo valor, **Then** as duas faces seguem essa escolha da peça.
8. **Given** marcações ou anéis nas duas faces e a exportação liberada, **When** o designer baixa o arquivo de duas cores, **Then** o corpo usa a cor de base e as marcações e anéis das duas faces usam a cor de detalhe.

---

### User Story 3 - Repetir a face principal com o modo espelho (Priority: P3)

O designer liga o modo espelho quando os dois lados devem ser iguais. Os ajustes separados da outra face somem, e tudo o que ele define na face principal passa a valer também do outro lado.

**Why this priority**: Muitas moedas e fichas repetem a mesma marca dos dois lados. O espelho faz isso sem obrigar o designer a reeditar a segunda face, e pode entrar depois que as faces já conseguem divergir.

**Independent Test**: Ligar o modo espelho, trocar o texto, o anel e o estilo da face principal, girar a peça e confirmar que a outra face acompanha. Desligar o espelho, mudar só a face oposta e confirmar que a principal permanece.

**Acceptance Scenarios**:

1. **Given** o modo espelho ligado, **When** o designer procura os controles de conteúdo, anel e estilo da face oposta, **Then** esses controles ficam ocultos, e formato, tamanho, espessura e cores da peça continuam disponíveis.
2. **Given** o modo espelho ligado, **When** o designer muda o texto, o anel ou o estilo da face principal, **Then** a face oposta mostra as mesmas escolhas, legíveis ao olhar essa face por fora, e a pré-visualização atualiza as duas.
3. **Given** uma face oposta já personalizada de outro jeito, **When** o designer liga o modo espelho, **Then** a face oposta passa a repetir a face principal e as escolhas anteriores da face oposta são substituídas.
4. **Given** o modo espelho ligado e o estilo em relevo, **When** o designer lê a altura, **Then** as duas faces somam a mesma altura de relevo à espessura da base.
5. **Given** o modo espelho estava ligado, **When** o designer o desliga, **Then** as duas faces continuam iguais, os controles da face oposta voltam, e uma mudança feita só na face oposta deixa a face principal como estava.
6. **Given** o modo espelho ligado e a face principal reprovada na verificação, **When** o designer tenta baixar a peça, **Then** nenhum arquivo é gerado.

---

### Edge Cases

- Com o espelho desligado, trocar o tipo de conteúdo de uma face deixa o tipo da outra face como estava.
- Texto vazio em uma face que está no modo texto não impede a exportação e não desenha letras nessa face. Código, emoji e desenho continuam exigindo dados válidos nessa face.
- Texto com acento ou símbolo fora do conjunto aceito é recusado na face em edição, com a mesma explicação de caracteres já usada hoje.
- Tamanho, espessura, largura do anel, recuo e afastamento vazios, negativos ou acima do máximo não alteram nenhuma face para um valor inválido.
- Anel, recuo e afastamento que se cruzariam são limitados naquela face, de modo que sobre área útil e o anel permaneça dentro dela.
- A altura anunciada soma o relevo de cada face cujo estilo é relevo. Face nivelada ou em baixo-relevo não aumenta a altura. Anel e conteúdo da mesma face em relevo contam uma vez só.
- Baixo-relevo nas duas faces não abre passagem de um lado ao outro.
- Um código em baixo-relevo bloqueia a exportação mesmo que a outra face esteja em relevo, com bom contraste.
- Contraste, ordem das cores e catálogo usam as duas cores da peça para as duas faces. O detalhe precisa ser mais escuro que a base quando a face leva código.
- Margem compacta de 2 módulos avisa, sem bloquear, na face que a usa. A margem padrão continua de 4 módulos.
- Se o tamanho mínimo calculado para uma face passar de 80 mm, essa face não oferece aplicar esse tamanho e pede para encurtar o conteúdo. Aplicar um tamanho sugerido muda o tamanho da peça inteira e as duas faces são verificadas de novo.
- Conteúdo de código acima de 512 caracteres bloqueia a face que o contém.
- Enquanto a pré-visualização não está pronta, o download não produz arquivo de uma peça incompleta.
- Dois downloads seguidos não misturam a face antiga com a nova: cada arquivo reflete as duas faces visíveis no momento do clique.
- Credenciais de rede e dados de contato, em qualquer face, permanecem no computador. Fechar ou recarregar a ferramenta descarta as duas faces.
- Ligar o espelho substitui na hora a face oposta. Desligar o espelho não recupera o que havia nela antes da cópia.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A peça MUST ter exatamente duas faces: a face principal, que é a face já personalizada hoje, e a face oposta, que é o outro lado da mesma peça.
- **FR-002**: Na abertura, a face principal MUST ser a ficha inicial atual, a face oposta MUST estar lisa, sem marcação e sem anel, e o modo espelho MUST estar desligado. A altura anunciada MUST coincidir com a da ficha de uma face.
- **FR-003**: Com o modo espelho desligado, o designer MUST poder escolher qual face está em edição, a ferramenta MUST indicar essa face, e conteúdo, anel e estilo MUST mudar só a face em edição.
- **FR-004**: Cada face MUST aceitar texto, ícone, código ou desenho vetorial, MUST poder ficar sem marcação, e MUST poder usar um tipo diferente da outra face, inclusive dois desenhos distintos. O emoji continua sendo a alternativa do modo ícone.
- **FR-005**: Cada face MUST obedecer aos limites já em vigor para uma face, com cota própria: até 8 caracteres no texto, as duas fontes já oferecidas, os seis ícones, um único emoji do conjunto incluído, legenda de código de até 12 caracteres, carga de código de até 512 caracteres, desenho de até 200 KB com no máximo 64 formas preenchidas, e o mesmo conjunto de caracteres do texto.
- **FR-006**: Cada face MUST ter inclusão de anel, largura, recuo e afastamento do conteúdo próprios, com os mesmos limites de hoje calculados nessa face. A largura mínima do anel ligado permanece 0,6 mm. Com o anel desligado, largura e recuo não entram nessa face, e o afastamento continua medido da borda externa.
- **FR-007**: Cada face MUST ter o próprio estilo de detalhe, entre relevo, nivelado e baixo-relevo, e a própria altura de detalhe, entre 0,6 mm, 0,8 mm e 1,2 mm. O anel e o conteúdo da mesma face MUST compartilhar o estilo e a altura dessa face.
- **FR-008**: Formato, tamanho, espessura e as duas cores MUST continuar sendo escolhas da peça e MUST valer para as duas faces. O catálogo, os intervalos e os passos permanecem os atuais: formatos de círculo a octágono, tamanho de 18 mm a 80 mm e espessura de 1,6 mm a 8 mm.
- **FR-009**: Com o modo espelho ligado, a ferramenta MUST ocultar os controles de conteúdo, anel e estilo da face oposta, MUST manter visíveis os controles da peça, e MUST reaplicar na face oposta toda mudança de conteúdo, anel, estilo e altura de detalhe feita na face principal.
- **FR-010**: Ligar o modo espelho MUST substituir a face oposta pelas escolhas atuais da face principal. Desligar o modo espelho MUST conservar essa cópia e MUST voltar a mostrar os controles da face oposta.
- **FR-011**: Cada face, olhada por fora, MUST mostrar o seu conteúdo na orientação de leitura, com texto e código legíveis nesse lado.
- **FR-012**: A pré-visualização MUST permitir girar a peça para inspecionar as duas faces, nas duas cores escolhidas, e MUST mostrar largura × profundidade × altura em milímetros. A altura MUST ser a espessura da base mais a altura de detalhe de cada face cujo estilo é relevo.
- **FR-013**: O STL MUST ser uma peça sólida das duas faces. O 3MF MUST continuar em duas cores: o corpo na cor de base e as marcações e anéis das duas faces na cor de detalhe.
- **FR-014**: A exportação de qualquer arquivo MUST ficar bloqueada se uma das faces estiver inválida. A mensagem MUST nomear a face e o motivo. Uma face oposta lisa MUST permitir a exportação quando a face principal estiver válida.
- **FR-015**: A verificação de um código MUST usar a área útil, o estilo e a margem da face que o contém, e as cores da peça. Continuam bloqueando essa face: dados incompletos, módulo menor que 1,26 mm, contraste menor que 4,5 para 1, detalhe que não é mais escuro que a base e estilo em baixo-relevo. A margem compacta MUST avisar sem bloquear.
- **FR-016**: Para cada face que contém um código, quando a peça pode ser exportada, o designer MUST poder baixar um SVG e um PNG desse código, identificados pela face.
- **FR-017**: Aplicar o tamanho mínimo sugerido por uma face MUST alterar o tamanho da peça e MUST verificar as duas faces de novo. Um tamanho sugerido acima de 80 mm MUST NOT ser oferecido.
- **FR-018**: A peça baixada MUST ser um sólido fechado, com material contínuo entre as faces, também quando as duas faces estão em baixo-relevo.
- **FR-019**: A ferramenta MUST continuar no computador do designer, sem conta e sem enviar desenho, credenciais ou arquivos. Fechar ou recarregar MUST descartar as duas faces.
- **FR-020**: Enquanto a pré-visualização não está pronta, o download MUST NOT gerar arquivo. Dois downloads seguidos MUST refletir, cada um, as duas faces visíveis no momento do clique.

### Key Entities

- **Peça**: Formato, tamanho, espessura, cor de base, cor de detalhe, modo espelho ligado ou desligado, face principal e face oposta.
- **Face**: Lado da peça, conteúdo ou ausência de marcação, anel (inclusão, largura, recuo e afastamento), estilo do detalhe e altura do detalhe.
- **Conteúdo da face**: Texto com fonte, ícone ou emoji, código com legenda e margem, ou um desenho vetorial.
- **Verificação da face**: Resultado do código, do emoji ou do desenho dessa face, com motivo, aviso e tamanho mínimo sugerido quando couber.
- **Arquivo exportado**: STL da peça, 3MF de duas cores, ou referência plana em SVG ou PNG ligada a uma face. Cada arquivo representa as faces visíveis no momento do download.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer sai da ficha inicial, coloca texto na face principal e um código legível na face oposta, confere as duas girando a pré-visualização e baixa o modelo sólido em menos de 4 minutos na primeira tentativa.
- **SC-002**: Em um conjunto de 10 peças com o modo espelho ligado, 100% mostram o mesmo conteúdo, o mesmo anel e o mesmo estilo nas duas faces, com leitura correta pelo lado de fora de cada face, e a face oposta não oferece controles próprios.
- **SC-003**: Em uma revisão lado a lado, uma peça com anel e relevo só em uma face, e detalhe nivelado sem anel na outra, é reconhecível assim na pré-visualização e no modelo baixado.
- **SC-004**: 100% das peças em que qualquer face falha na verificação ficam sem download até a correção, e a mensagem nomeia a face responsável.
- **SC-005**: Em todas as combinações de relevo, nivelado e baixo-relevo entre as duas faces, a altura anunciada é a espessura da base mais o relevo de cada face em relevo, e a peça baixada não tem furo de uma face à outra.
- **SC-006**: Com o espelho desligado e a face oposta lisa, a face principal e a altura anunciada coincidem com a ficha de uma face em 100% de uma lista de verificação da peça inicial e de cinco ajustes de formato, texto, tamanho, espessura e anel feitos só na face principal.
- **SC-007**: Durante a criação e a exportação, nenhum desenho, credencial de rede ou arquivo precisa sair do computador do designer.

## Assumptions

- O público continua sendo uma pessoa só, no navegador do próprio computador, desenhando fichas, moedas e tokens. Não há papéis, conta, projeto salvo nem várias peças na mesma mesa.
- Esta versão depende da ficha de uma face já disponível: quatro tipos de conteúdo, anel, três estilos, duas cores, STL, 3MF de duas cores e referência plana do código.
- A face oposta começa lisa e o modo espelho começa desligado, para a ficha de um lado só continuar igual até o designer optar pelo segundo lado.
- O modo espelho copia as escolhas da face principal para a face oposta. Cada face, vista por fora, fica legível. A cópia substitui a face oposta no momento em que o espelho é ligado.
- Dentro de uma face, anel e conteúdo compartilham um estilo e uma altura de detalhe. Largura, recuo e afastamento do anel acompanham a inclusão e também são próprios da face.
- Formato, tamanho, espessura e as duas cores permanecem da peça. Marcações e anéis das duas faces usam a cor de detalhe; o corpo usa a cor de base. Não há uma terceira cor nem uma cor diferente por face.
- A face principal é a face que a ferramenta já personaliza. Não há controle para inverter qual lado é a principal.
- Texto vazio significa face sem letras e pode ser exportado. Código, emoji e desenho dessa face seguem exigindo dados válidos.
- Os limites de caracteres, arquivo e código valem por face. Uma face não consome a cota da outra.
- A borda da peça não é uma terceira superfície decorável. Novos tipos de conteúdo ficam fora desta versão.
- A altura anunciada é mostrada em milímetros. Na ficha inicial, com relevo só na face principal, ela continua sendo a espessura da base mais esse relevo. Com as duas faces em relevo de 0,8 mm e base de 3 mm, a altura anunciada passa a ser 4,6 mm.
