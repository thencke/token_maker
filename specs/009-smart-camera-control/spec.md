# Feature Specification: Controle inteligente da câmera

**Feature Branch**: `009-smart-camera-control`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Controle de camera inteligente. Quando o usuario clica em Face oposta a camera que mostra o modelo vai mostrar por padrão o lado oposto ao lado principal; ao clicar em Face principal o foco volta a mostrar a face principal. Evitar de resetar a camera para o padrão sempre que algum parametro muda — se o usuario move o modelo e o deixa em uma posição/angulo especifico, ao alterar parametros (ex.: espessura) o render deve lembrar a posição e não resetar. Ao mudar de face (Face principal / Face oposta) então a camera reseta mostrando a face escolhida vista de cima."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver a face em edição de cima ao trocar o seletor (Priority: P1)

O designer troca entre Face principal e Face oposta. A pré-visualização 3D responde na hora: a câmera volta ao enquadramento padrão da face escolhida, vista de cima, para que o conteúdo em edição fique legível sem girar a peça manualmente.

**Why this priority**: Sem esse alinhamento, escolher a face oposta deixa o designer olhando o lado errado ou um ângulo aleatório. É o núcleo do “controle inteligente” pedido.

**Independent Test**: Com a peça na vista padrão da face principal, clicar Face oposta e confirmar que a câmera mostra a face oposta de cima. Clicar Face principal e confirmar o retorno à vista de cima da face principal.

**Acceptance Scenarios**:

1. **Given** a face principal selecionada e a câmera na vista padrão dessa face, **When** o designer clica em Face oposta, **Then** a câmera reseta e mostra a face oposta vista de cima.
2. **Given** a face oposta selecionada e a câmera na vista padrão dessa face, **When** o designer clica em Face principal, **Then** a câmera reseta e mostra a face principal vista de cima.
3. **Given** qualquer face selecionada, **When** o designer clica de novo no mesmo seletor de face já ativo, **Then** a câmera permanece como está (não há reset desnecessário).
4. **Given** a peça acabou de abrir, **When** o designer ainda não trocou de face, **Then** a câmera inicia mostrando a face principal vista de cima.

---

### User Story 2 - Manter o ângulo ao ajustar parâmetros da peça (Priority: P1)

O designer gira e aproxima a peça até um ângulo útil (borda, relevo, anel). Depois muda espessura, tamanho, texto, cor ou outro parâmetro. A pré-visualização atualiza a geometria, mas a câmera permanece exatamente onde ele a deixou.

**Why this priority**: O reset a cada alteração é o problema explícito do pedido. Preservar o ângulo evita retrabalho e permite inspecionar o efeito da mudança no mesmo enquadramento.

**Independent Test**: Girar a peça para um ângulo lateral distinto do padrão, alterar a espessura e confirmar que a câmera não volta à vista de cima. Repetir com outro parâmetro (ex.: tamanho) e o mesmo resultado.

**Acceptance Scenarios**:

1. **Given** o designer posicionou a câmera num ângulo diferente do padrão, **When** ele altera a espessura da peça, **Then** a geometria atualiza e a câmera permanece no mesmo ângulo e distância.
2. **Given** a câmera num ângulo personalizado, **When** ele altera tamanho, formato, cor de base, cor de detalhe, conteúdo de face, anel, estilo de detalhe ou qualquer outro parâmetro da peça que não seja a troca de face, **Then** a câmera não reseta para a vista padrão.
3. **Given** a câmera num ângulo personalizado na face principal, **When** ele altera um parâmetro e a pré-visualização termina de redesenhar, **Then** o ponto de vista continua o mesmo de antes da alteração, sem salto perceptível para a vista de cima.

---

### User Story 3 - Reset só na troca de face, mesmo após ângulo livre (Priority: P2)

O designer posicionou a câmera livremente na face principal. Ao passar para Face oposta (ou voltar), o enquadramento livre é abandonado de propósito: a câmera reseta para a vista de cima da face recém-escolhida, para o conteúdo daquela face ficar legível de imediato.

**Why this priority**: Complementa as duas histórias anteriores: preservar ângulo em edições, mas priorizar legibilidade da face ao trocar o seletor.

**Independent Test**: Na face principal, girar a peça; clicar Face oposta e ver a vista de cima da face oposta; girar de novo; clicar Face principal e ver a vista de cima da face principal.

**Acceptance Scenarios**:

1. **Given** a face principal selecionada e a câmera num ângulo personalizado, **When** o designer clica em Face oposta, **Then** a câmera reseta e mostra a face oposta vista de cima (o ângulo personalizado da face anterior não é reutilizado).
2. **Given** a face oposta selecionada e a câmera num ângulo personalizado, **When** o designer clica em Face principal, **Then** a câmera reseta e mostra a face principal vista de cima.
3. **Given** o designer trocou de face e a câmera resetou, **When** ele volta a girar a peça e depois altera um parâmetro sem trocar de face, **Then** o novo ângulo é preservado até a próxima troca de face.

---

### Edge Cases

- Alterações rápidas e consecutivas de parâmetros (ex.: espessura várias vezes seguidas) não acumulam resets: cada redesenho mantém o ângulo atual.
- Enquanto a pré-visualização ainda está redesenhando após um parâmetro, a câmera não “pula” para a vista padrão no meio do redesenho.
- Trocar de face e imediatamente alterar um parâmetro: o reset da troca de face ocorre; o parâmetro seguinte não provoca um segundo reset.
- Zoom (aproximar/afastar) feito pelo designer conta como posição personalizada e também é preservado ao mudar parâmetros; só a troca de face restaura o enquadramento padrão da face (incluindo distância padrão dessa vista).
- Recarregar ou reabrir a ferramenta descarta ângulos personalizados e volta à vista de cima da face principal (comportamento de sessão, sem persistência entre visitas).
- Controles existentes de orbitar/girar a peça continuam disponíveis; esta feature não remove a interação manual com a câmera.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ao selecionar Face principal (quando a seleção efetiva muda para essa face), a câmera MUST resetar para a vista padrão da face principal, vista de cima.
- **FR-002**: Ao selecionar Face oposta (quando a seleção efetiva muda para essa face), a câmera MUST resetar para a vista padrão da face oposta, vista de cima.
- **FR-003**: A vista padrão de cada face MUST enquadrar essa face de frente/acima de modo que o conteúdo da face fique legível sem o designer precisar girar a peça.
- **FR-004**: Alterações de parâmetros da peça (espessura, dimensões, formato, cores, conteúdo, anel, estilo de detalhe e demais controles que não sejam a troca de face) MUST NÃO resetar a câmera para a vista padrão.
- **FR-005**: Após o designer orbitar, girar, aproximar ou afastar a peça, a ferramenta MUST lembrar esse ponto de vista enquanto a face em edição permanecer a mesma e nenhum reset explícito de face ocorrer.
- **FR-006**: Clicar no seletor da face já ativa MUST NÃO provocar reset da câmera.
- **FR-007**: Na abertura da ferramenta, a câmera MUST iniciar na vista padrão da face principal, vista de cima.
- **FR-008**: O reset por troca de face MUST ter precedência sobre qualquer ângulo personalizado anterior: o ângulo livre da face anterior não é reaplicado após a troca.

### Key Entities

- **Camera viewpoint**: O ponto de vista atual da pré-visualização 3D (ângulo, distância e alvo do olhar). Pode ser o padrão de uma face ou um ajuste feito pelo designer.
- **Face selection**: Qual face está em edição (principal ou oposta). Mudança efetiva dessa seleção é o único gatilho intencional de reset da câmera nesta feature.
- **Default face view**: Enquadramento padrão associado a cada face — vista de cima dessa face, usado na abertura e após cada troca de face.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das trocas efetivas entre Face principal e Face oposta, a pré-visualização mostra a face escolhida vista de cima sem o designer precisar ajustar a câmera manualmente.
- **SC-002**: Em pelo menos 10 alterações consecutivas de parâmetros distintos com a câmera num ângulo personalizado, o ângulo permanece o mesmo após cada redesenho (zero resets indesejados).
- **SC-003**: Um designer consegue inspecionar o efeito de mudar a espessura num ângulo lateral sem reajustar a câmera, e em seguida, ao trocar de face, ver a nova face de cima em no máximo um clique no seletor.
- **SC-004**: Em teste com 5 designers habituados à ferramenta, pelo menos 4 relatam que a câmera “só volta ao padrão quando eu mudo de face”, sem surpresas ao editar espessura ou conteúdo.

## Assumptions

- Os botões Face principal e Face oposta já existem e apenas controlam qual face está em edição; esta feature altera o comportamento da câmera em resposta a essa seleção e às mudanças de parâmetros.
- “Vista de cima” significa o enquadramento padrão já usado hoje para a face principal, espelhado/invertido de forma análoga para a face oposta.
- Não há botão separado de “resetar câmera”: o reset intencional nesta versão ocorre só na troca efetiva de face (e no carregamento inicial).
- Persistência do ângulo entre recarregamentos da página está fora de escopo.
- Exportação (download do modelo) e demais fluxos de edição de conteúdo permanecem inalterados; só a política de reset da câmera muda.
