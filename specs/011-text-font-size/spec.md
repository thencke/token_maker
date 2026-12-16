# Feature Specification: Tamanho fixo da fonte de texto

**Feature Branch**: `011-text-font-size`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Escolha do tamanho da fonte dos elementos tipo Texto. Atualmente a fonte é adaptativa, conforme o tamanho do texto a fonte segue um tamanho dinâmico. Vamos criar um campo para informar o tamanho da fonte e ela deve seguir esse tamanho, ou seja, elementos do tipo texto não podem ser redimensionados, apenas reposicionados."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Definir o tamanho da letra (Priority: P1)

O designer abre um elemento de texto e encontra um campo para o tamanho da fonte. Informa um valor, vê a letra mudar de tamanho na pré-visualização sem alterar o conteúdo nem a fonte escolhida, e baixa a peça com essa mesma altura de letra.

**Why this priority**: Hoje o tamanho da letra acompanha a caixa do elemento. O pedido principal é o designer controlar a letra por um valor explícito.

**Independent Test**: Na ficha inicial, no elemento "+10", mudar o tamanho da fonte para um valor maior e depois para um menor. A pré-visualização muda a altura da letra a cada troca. O arquivo baixado do último valor mostra a mesma altura.

**Acceptance Scenarios**:

1. **Given** um elemento de texto, **When** o designer olha os controles desse elemento, **Then** existe um campo para informar o tamanho da fonte, distinto do campo de conteúdo e da escolha de fonte.
2. **Given** o texto "+10" com um tamanho de fonte já definido, **When** o designer aumenta o valor do campo, **Then** a pré-visualização mostra a mesma palavra com letras maiores, antes de qualquer download.
3. **Given** o mesmo texto, **When** o designer diminui o valor do campo, **Then** a pré-visualização mostra letras menores e o conteúdo e a fonte escolhida permanecem.
4. **Given** um tamanho confirmado no elemento, **When** o designer baixa a peça, **Then** o modelo sólido usa essa mesma altura de letra no relevo ou no nível que o estilo do detalhe já define.
5. **Given** dois elementos de texto na mesma face, **When** o designer define tamanhos diferentes, **Then** cada um guarda o próprio tamanho e a pré-visualização mostra as duas alturas ao mesmo tempo.

---

### User Story 2 - Texto só se move, não se redimensiona (Priority: P1)

Na janela de posicionamento, o designer seleciona um texto, move-o pela face e confirma. Não encontra alças de redimensionamento nesse elemento. Ícone, código e desenho continuam com moldura e alças como hoje.

**Why this priority**: Sem bloquear o redimensionamento do texto, o tamanho da letra voltaria a depender da caixa e contradiria o campo explícito.

**Independent Test**: Abrir Reposicionar, selecionar o "+10" e verificar que não há alças de tamanho; arrastar o corpo move o texto. Selecionar um ícone e verificar que as alças de redimensionamento continuam disponíveis.

**Acceptance Scenarios**:

1. **Given** a janela de posicionamento aberta e um elemento de texto selecionado, **When** o designer olha a seleção, **Then** não aparecem alças de redimensionamento nesse elemento.
2. **Given** o mesmo texto selecionado, **When** o designer arrasta o corpo do elemento, **Then** só a posição muda; a altura da letra permanece a do campo de tamanho da fonte.
3. **Given** um ícone, um código ou um desenho selecionado, **When** o designer olha a seleção, **Then** a moldura e as alças de redimensionamento continuam disponíveis como hoje.
4. **Given** um texto com tamanho de fonte definido, **When** o designer confirma só um reposicionamento, **Then** a pré-visualização e o arquivo baixado mantêm essa altura de letra e o novo lugar.
5. **Given** um arraste de lugar ainda não confirmado, **When** o designer cancela ou fecha a janela sem confirmar, **Then** a posição volta ao que estava confirmado; o tamanho da fonte nos controles permanece o que já estava salvo.

---

### User Story 3 - Tamanho por face e com espelho (Priority: P2)

O designer define um tamanho na face principal e outro na face oposta com o espelho desligado. Com o espelho ligado, o tamanho de um lado acompanha o do outro, com o texto legível por fora.

**Why this priority**: O tamanho da fonte segue a mesma regra de independência e espelho que já vale para conteúdo e fonte do texto.

**Independent Test**: Dois textos na face principal com tamanhos diferentes. Com o espelho desligado, mudar só a face oposta. Ligar o espelho, mudar o tamanho na principal e ver a oposta repetir.

**Acceptance Scenarios**:

1. **Given** o modo espelho desligado, **When** o designer altera o tamanho da fonte só na face oposta, **Then** os textos da face principal permanecem com o tamanho que tinham.
2. **Given** o modo espelho ligado, **When** o designer altera o tamanho da fonte na face principal, **Then** o texto correspondente da outra face usa o mesmo tamanho, legível por fora.
3. **Given** um texto já com tamanho definido, **When** o designer troca a família de fonte ou o conteúdo, **Then** o tamanho informado permanece até o designer mudar o campo.

---

### Edge Cases

- Texto vazio não desenha letra; o campo de tamanho permanece editável e o valor fica guardado para quando houver conteúdo.
- Tamanhos abaixo do mínimo permitido param no mínimo; tamanhos acima do máximo permitido param no máximo.
- Um texto cujo desenho, na altura escolhida, ultrapassa o contorno externo não pode ser confirmado fora da face: o designer precisa reduzir o tamanho ou reposicionar até caber, pelas mesmas regras de cabimento já usadas no posicionamento.
- Trocar formato, largura ou altura da face não altera o valor do campo de tamanho; se o texto deixar de caber, valem as regras de cabimento já existentes para posicionamento.
- Ícone, código e desenho não ganham o campo de tamanho da fonte e continuam redimensionáveis pela moldura.
- Presets e fichas já salvos que tinham texto redimensionado pela caixa passam a usar o tamanho de fonte padrão até o designer informar outro valor; a posição confirmada permanece.
- Aviso de traço fino em fontes do Google Fonts continua baseado no tamanho atual da letra; mudar o campo pode fazer o aviso aparecer ou sumir.
- Quebra em espaços e afastamento continuam valendo; a altura da letra vem do campo, não da caixa do elemento.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada elemento de texto MUST expor um campo editável de tamanho da fonte, separado do conteúdo e da escolha de fonte.
- **FR-002**: A pré-visualização e o arquivo baixado MUST desenhar a letra na altura informada nesse campo, e MUST NOT adaptar a altura da letra à largura ou à altura da caixa do elemento.
- **FR-003**: Cada elemento de texto MUST guardar o próprio tamanho da fonte. Elementos da mesma face MAY usar tamanhos diferentes.
- **FR-004**: Elementos de texto MUST poder ser reposicionados e MUST NOT oferecer redimensionamento por alças na janela de posicionamento.
- **FR-005**: Elementos que não são texto (ícone, código, desenho) MUST continuar redimensionáveis como hoje e MUST NOT receber o campo de tamanho da fonte.
- **FR-006**: O tamanho da fonte MUST ser informado em milímetros e MUST representar a altura da letra maiúscula na escala de impressão da peça.
- **FR-007**: O valor permitido MUST ficar entre 2 mm e 20 mm inclusive. Valores fora dessa faixa MUST ser rejeitados ou limitados a esses extremos, com o valor efetivo refletido no campo.
- **FR-008**: O valor inicial de um elemento de texto novo MUST ser 6 mm.
- **FR-009**: Com o espelho desligado, o tamanho da face oposta MUST permanecer independente. Com o espelho ligado, a face oposta MUST repetir o tamanho do texto correspondente, legível por fora.
- **FR-010**: Alterar conteúdo, família de fonte, relevo/nível, afastamento ou posição MUST preservar o tamanho da fonte já informado, salvo quando o designer altera o próprio campo.
- **FR-011**: O texto MUST permanecer inteiro dentro do contorno externo da face na posição e no tamanho confirmados; se não couber, o designer MUST poder corrigir reduzindo o tamanho ou movendo o elemento antes de confirmar um estado inválido para exportação.
- **FR-012**: Fichas e presets já existentes MUST abrir com textos no tamanho padrão de 6 mm quando ainda não houver tamanho de fonte gravado, sem perder a posição confirmada.

### Key Entities

- **Tamanho da fonte**: altura, em milímetros, da letra maiúscula aplicada a um elemento de texto. Vale por elemento e não depende da caixa de redimensionamento.
- **Elemento de texto**: trecho escrito de uma face. Guarda o texto, a fonte e exatamente um tamanho de fonte. Pode ser movido; não é redimensionado por alças.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos elementos de texto, o designer consegue definir o tamanho da fonte por um campo dedicado e vê a pré-visualização refletir o novo valor antes do download.
- **SC-002**: Em uma verificação lado a lado, a altura da letra no modelo baixado coincide com o valor informado no campo, com tolerância de 0,1 mm.
- **SC-003**: Na janela de posicionamento, 100% dos elementos de texto selecionados não apresentam alças de redimensionamento, enquanto ícone, código e desenho as mantêm.
- **SC-004**: Dois textos na mesma face com tamanhos distintos (por exemplo 4 mm e 10 mm) aparecem com alturas diferentes na pré-visualização e no arquivo baixado.
- **SC-005**: Com o espelho ligado, alterar o tamanho em um lado faz o texto correspondente do outro lado coincidir no mesmo valor em até uma confirmação.
- **SC-006**: Um designer consegue ajustar o tamanho e reposicionar um texto, e confirmar o resultado, em menos de 1 minuto na ficha inicial.

## Assumptions

- A unidade é milímetro na escala da peça impressa, alinhada às demais medidas de face e de impressão do produto.
- A altura informada é a da letra maiúscula; minúsculas e acentos acompanham a proporção natural da fonte escolhida.
- O intervalo 2–20 mm cobre marcações pequenas legíveis e títulos grandes em fichas de mesa típicas; o padrão 6 mm corresponde à altura de referência já usada para legibilidade de impressão.
- Remover o redimensionamento por alças aplica-se somente a elementos do tipo texto. Os demais tipos não mudam nesta versão.
- A caixa antiga que escalava a letra deixa de controlar o tamanho tipográfico; o campo passa a ser a única origem desse tamanho.
- Presets e fichas sem tamanho de fonte gravado recebem 6 mm. Posição e demais propriedades já salvas permanecem.
- Espelho, duas faces, quebra em espaços, afastamento, escolha de fonte (lista fixa e Google Fonts) e avisos de traço fino já existem e passam a considerar o tamanho informado no campo.
- Edição de contorno da letra, tamanho por caractere e unidades tipográficas (pt/px) ficam fora desta versão.
