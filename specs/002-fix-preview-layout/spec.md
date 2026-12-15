# Feature Specification: Corrigir pré-visualização e layout do criador

**Feature Branch**: `002-fix-preview-layout`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Corrigir bug onde o texto digitado, no exemplo \"+50\" não aparece no modelo. Diminuir o tamanho do canvas no geral para que não necessite barra de rolagem, o canvas deve ficar fixo e somente a lista de params na esquerda deve ter rolagem. Outro bug, ao desmarcar a opção Incluir Anel, o modelo inteiro some do canvas. O estilo visual também não me agrada traga um ar moderno e use componente do shadcn nessa versão."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver o texto na peça (Priority: P1)

O designer digita um rótulo curto, como "+50", e esse texto aparece na face da peça na pré-visualização, no mesmo estilo de relevo e na mesma cor de detalhe já escolhidos.

**Why this priority**: Sem o texto visível, a ferramenta não cumpre o motivo de existir. O anel sozinho não identifica a ficha.

**Independent Test**: Com o formato círculo, tamanho 32 mm e texto "+50", a pré-visualização mostra o "+50" dentro da face. Trocar para "A1" substitui o texto anterior. Apagar o texto deixa a face sem letras e mantém o corpo da peça.

**Acceptance Scenarios**:

1. **Given** uma peça com texto "+50" e anel ligado, **When** a pré-visualização termina de atualizar, **Then** os caracteres "+50" aparecem na face, legíveis, sem ficar atrás do anel nem fora da borda.
2. **Given** o texto já visível, **When** o designer altera um caractere permitido, **Then** a face mostra o novo texto e o texto antigo deixa de aparecer.
3. **Given** os três estilos de detalhe, **When** o designer alterna relevo, nivelado e baixo-relevo, **Then** o texto continua presente e acompanha o estilo escolhido.
4. **Given** um texto vazio, **When** a pré-visualização atualiza, **Then** não há letras na face e o corpo da peça permanece visível.

---

### User Story 2 - Manter a peça ao tirar o anel (Priority: P1)

O designer desliga "Incluir anel" e a peça continua na pré-visualização, só que sem a faixa decorativa.

**Why this priority**: Perder a peça inteira impede ajustar o acabamento e parece que o desenho foi apagado.

**Independent Test**: Com texto visível e anel ligado, desligar o anel. A face e o texto continuam. Ligar de novo traz a faixa de volta, sem apagar o texto.

**Acceptance Scenarios**:

1. **Given** uma peça visível com anel ligado, **When** o designer desmarca "Incluir anel", **Then** a faixa some e o corpo, a face e o conteúdo continuam na pré-visualização.
2. **Given** o anel desligado, **When** o designer gira e aproxima a pré-visualização, **Then** a peça continua inteira, com a face de baixo apoiada e as dimensões anunciadas coerentes com o tamanho e a espessura.
3. **Given** o anel desligado, **When** o designer marca "Incluir anel" outra vez, **Then** a faixa volta e o conteúdo que já estava na face permanece.

---

### User Story 3 - Caber na janela sem rolar a página (Priority: P2)

A área de pré-visualização fica fixa na altura da janela. Só a coluna de parâmetros da esquerda rola quando os controles não cabem.

**Why this priority**: A rolagem da página inteira esconde a peça e o botão de download. O designer precisa ver o modelo enquanto mexe nos parâmetros.

**Independent Test**: Em uma janela de notebook, abrir o criador. A página não ganha barra de rolagem. A peça permanece visível. Rolar a coluna da esquerda percorre os parâmetros até as cores e o restante da tela não se move.

**Acceptance Scenarios**:

1. **Given** uma janela de pelo menos 1280×800, **When** o criador abre, **Then** cabe sem barra de rolagem na página, e a pré-visualização ocupa a área restante ao lado da coluna de parâmetros.
2. **Given** mais parâmetros do que a altura da coluna, **When** o designer rola essa coluna, **Then** só ela se move, e a pré-visualização, o título e a barra de download permanecem no lugar.
3. **Given** a janela é redimensionada sem ficar menor que um notebook comum, **When** a altura muda, **Then** a pré-visualização encolhe ou cresce com a janela e a página continua sem rolagem própria.
4. **Given** a coluna da esquerda em uma janela estreita, **When** a largura não comporta as duas colunas lado a lado, **Then** os parâmetros ficam acima da pré-visualização, a pré-visualização continua com altura limitada à janela e só a lista de parâmetros rola.

---

### User Story 4 - Aparência moderna dos controles (Priority: P3)

Os controles passam a ter uma aparência moderna e consistente: botões, campos, seletores e o interruptor do anel parecem o mesmo produto, com contraste confortável no tema escuro.

**Why this priority**: A correção do texto e do anel devolve a função. A aparência melhora a leitura, mas não bloqueia o desenho da peça.

**Independent Test**: Percorrer formato, texto, medidas, anel, estilo e cores. Cada controle é reconhecível, o item selecionado se destaca, e o texto de ajuda continua legível.

**Acceptance Scenarios**:

1. **Given** o criador aberto, **When** o designer olha a coluna de parâmetros, **Then** campos, botões, listas e o interruptor seguem uma mesma linguagem visual moderna, com espaçamento regular e rótulos legíveis.
2. **Given** um formato, um estilo ou um modo de conteúdo selecionado, **When** o designer compara com as opções não selecionadas, **Then** a opção ativa é distinguível sem depender só da cor do texto.
3. **Given** o tema escuro atual, **When** o designer lê rótulos, valores e textos de ajuda, **Then** o contraste permite ler sem aproximar da tela.

---

### Edge Cases

- Texto no limite de 8 caracteres, como "12345678", continua dentro da face.
- Texto só com símbolos permitidos, como "+50", "A1" e "!", aparece por inteiro.
- Caractere fora do conjunto permitido não entra no campo e não apaga o que já estava visível.
- Anel desligado com texto vazio ainda mostra o corpo da peça.
- Anel desligado e ligado de novo não desloca a peça para fora da pré-visualização.
- A altura anunciada continua somando o relevo só quando o detalhe fica acima da face.
- Uma janela mais baixa que 800 px não cria uma segunda rolagem na página: a lista de parâmetros absorve o excesso.
- Durante a atualização da peça, o espaço da pré-visualização permanece reservado. A peça anterior não é substituída por um vazio permanente se a geração falhar; o designer vê o erro e o último modelo válido, ou uma mensagem clara se ainda não houver modelo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O texto digitado no campo de texto MUST aparecer na face da peça na pré-visualização, inclusive o exemplo "+50".
- **FR-002**: O texto MUST respeitar o afastamento do conteúdo e MUST permanecer dentro da face, com ou sem anel.
- **FR-003**: Alterar, apagar ou recolocar o texto MUST atualizar só o conteúdo da face, sem remover o corpo da peça.
- **FR-004**: O texto MUST continuar visível nos estilos relevo, nivelado e baixo-relevo.
- **FR-005**: Desmarcar "Incluir anel" MUST remover somente a faixa decorativa. O corpo, a face e o conteúdo MUST permanecer visíveis.
- **FR-006**: Marcar "Incluir anel" de novo MUST recolocar a faixa sem apagar o conteúdo nem esconder a peça.
- **FR-007**: Com o anel desligado, girar e aproximar a pré-visualização MUST continuar mostrando a peça completa.
- **FR-008**: A página do criador MUST caber na janela sem barra de rolagem própria em um notebook de 1280×800.
- **FR-009**: A pré-visualização MUST permanecer fixa enquanto o designer rola os parâmetros. Só a coluna da esquerda MUST rolar.
- **FR-010**: O título e a área de download MUST permanecer visíveis junto da pré-visualização, sem depender da rolagem dos parâmetros.
- **FR-011**: Em largura estreita, os parâmetros MUST ficar acima da pré-visualização, a pré-visualização MUST continuar limitada à altura da janela e só a lista de parâmetros MUST rolar.
- **FR-012**: Botões, campos, seletores e o interruptor MUST compartilhar uma aparência moderna e consistente, com a opção ativa claramente distinta.
- **FR-013**: Rótulos, valores e textos de ajuda MUST permanecer legíveis no tema escuro.
- **FR-014**: As regras já aceitas de formato, medidas, cores, exportação e conteúdo MUST continuar valendo. Esta correção não muda o que o arquivo baixado precisa conter.

### Key Entities

- **Peça visível**: Corpo, anel opcional e conteúdo da face mostrados ao mesmo tempo na pré-visualização.
- **Conteúdo de texto**: Rótulo de até 8 caracteres do conjunto já aceito, desenhado dentro da face.
- **Coluna de parâmetros**: Lista rolável dos controles. Não inclui a pré-visualização.
- **Área fixa**: Pré-visualização e barra de download, presas à janela.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 10 tentativas com textos diferentes dentro do conjunto permitido, incluindo "+50", o texto aparece na face nas 10.
- **SC-002**: Desligar e ligar o anel 10 vezes seguidas deixa a peça visível nas 10, e o texto que estava na face continua nas 10.
- **SC-003**: Em uma janela de 1280×800, a página do criador não apresenta barra de rolagem.
- **SC-004**: Ao rolar a coluna de parâmetros até o fim, a pré-visualização permanece no mesmo lugar da janela.
- **SC-005**: Um designer identifica o controle selecionado e lê os rótulos sem ampliar a página, na primeira passagem pelos parâmetros.

## Assumptions

- O criador já existe e esta correção altera a pré-visualização, o encaixe na janela e a aparência dos controles. Formatos, limites de medida, catálogo de cores e arquivos para download permanecem os da versão atual.
- "Canvas" significa a pré-visualização da peça, não um desenho 2D separado.
- A janela de referência para "sem rolagem da página" é 1280×800. Janelas menores reorganizam as colunas e mantêm a rolagem apenas na lista de parâmetros.
- O designer pediu uma linguagem visual moderna. O resultado exigido é a consistência e a leitura dos controles. A escolha de componentes nomeada no pedido fica para o planejamento, sem mudar o que a pessoa vê e faz.
- Se a geração da peça falhar, a interface não deixa a pré-visualização vazia sem explicação.
