# Feature Specification: Presets salvos do modelo

**Feature Branch**: `010-save-model-presets`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Salvar configurações no local storage. O usuario poderá salvar as configurações atuais do modelo em que ele está trabalhando no seu local storage. Terá um botão para criar um novo modelo zerado padrão e poderá alternar por meio de um seletor para configurações préviamente salvas que possuirá um nome, por exemplo \"Ficha ferramentas\". Ao clicar para criar um novo modelo o app pergunta se quer salvar os parametros do modelo atual ou se quer simplesmente descartar, se quiser salvar o usuario dá um nome novo ou seleciona da lista um existente e salva por cima (overwrite)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Salvar o modelo atual com um nome (Priority: P1)

O designer termina de ajustar uma ficha (formato, textos, cores, faces) e grava essa configuração no armazenamento local do navegador com um nome legível, por exemplo "Ficha ferramentas". Depois pode fechar a aba e, ao voltar, ainda encontra esse preset na lista.

**Why this priority**: Sem gravar e recuperar configurações nomeadas, o restante do fluxo (novo modelo, seletor, overwrite) não entrega valor.

**Independent Test**: Montar uma peça distinta do padrão, salvar como "Ficha ferramentas", recarregar a página e confirmar que o preset ainda aparece no seletor e, ao escolhê-lo, reconstitui a mesma peça.

**Acceptance Scenarios**:

1. **Given** uma peça em edição diferente do padrão, **When** o designer escolhe salvar e informa o nome "Ficha ferramentas", **Then** o preset aparece no seletor com esse nome e a peça em edição permanece como estava.
2. **Given** o preset "Ficha ferramentas" já salvo, **When** o designer fecha e reabre a ferramenta no mesmo navegador, **Then** o seletor ainda lista "Ficha ferramentas".
3. **Given** o designer escolhe salvar e digita um nome que já existe na lista, **When** confirma a sobrescrita, **Then** aquele preset passa a guardar a configuração atual e a versão anterior desse nome é substituída.
4. **Given** o designer escolhe salvar com um nome já existente, **When** cancela a sobrescrita, **Then** o preset antigo permanece intacto e a peça em edição não muda.
5. **Given** o designer tenta salvar com nome vazio ou só espaços, **When** confirma, **Then** o salvamento é recusado e o app pede um nome válido.

---

### User Story 2 - Alternar entre presets salvos (Priority: P1)

O designer usa o seletor para trocar entre configurações já gravadas. Ao escolher um preset, a ferramenta carrega todos os parâmetros daquele modelo e a pré-visualização acompanha.

**Why this priority**: O seletor é o meio principal de reutilizar o trabalho salvo.

**Independent Test**: Salvar dois presets diferentes ("Moeda" e "Ficha ferramentas"), selecionar um, depois o outro, e confirmar que a peça e a pré-visualização batem com cada um.

**Acceptance Scenarios**:

1. **Given** pelo menos dois presets salvos, **When** o designer escolhe um no seletor, **Then** a peça em edição passa a usar todos os parâmetros daquele preset e a pré-visualização reflete essa peça.
2. **Given** um preset selecionado, **When** o designer altera um parâmetro sem salvar de novo, **Then** a edição atual muda, mas o preset gravado na lista permanece com a versão salva até uma nova gravação ou sobrescrita.
3. **Given** alterações não salvas na peça atual, **When** o designer escolhe outro preset no seletor, **Then** o app pergunta se deseja salvar a peça atual, descartá-la ou cancelar a troca.
4. **Given** o diálogo de troca com alterações pendentes, **When** o designer escolhe descartar, **Then** a peça atual é substituída pelo preset escolhido e as alterações não salvas são perdidas.
5. **Given** o diálogo de troca com alterações pendentes, **When** o designer escolhe salvar (nome novo ou overwrite) e conclui, **Then** a peça atual é gravada e em seguida o preset escolhido no seletor é carregado.
6. **Given** o diálogo de troca, **When** o designer cancela, **Then** permanece na peça atual e o seletor não muda para o outro preset.

---

### User Story 3 - Criar um novo modelo zerado com salvamento opcional (Priority: P1)

O designer clica para criar um novo modelo. O app pergunta se quer salvar os parâmetros atuais ou descartá-los. Se salvar, informa um nome novo ou escolhe um existente para sobrescrever. Em seguida a ferramenta volta ao modelo padrão inicial (zerado).

**Why this priority**: Fluxo explícito do pedido: novo modelo + decisão de salvar ou descartar + nome novo ou overwrite.

**Independent Test**: Partir de uma peça personalizada, clicar em novo modelo, salvar como "Temp", e confirmar que a peça volta ao padrão e "Temp" aparece no seletor. Repetir descartando e confirmar que nada novo é gravado e a peça volta ao padrão.

**Acceptance Scenarios**:

1. **Given** uma peça personalizada em edição, **When** o designer clica em criar novo modelo, **Then** o app pergunta se deseja salvar os parâmetros atuais ou descartá-los (e permite cancelar a ação).
2. **Given** o diálogo de novo modelo, **When** o designer escolhe descartar, **Then** a peça em edição é substituída pelo modelo padrão inicial da ferramenta e nenhum preset novo é criado.
3. **Given** o diálogo de novo modelo, **When** o designer escolhe salvar, informa um nome novo e confirma, **Then** o preset é gravado com esse nome, a peça em edição vira o modelo padrão inicial e o seletor passa a incluir o novo nome.
4. **Given** o diálogo de novo modelo e a opção de salvar, **When** o designer seleciona um preset existente e confirma a sobrescrita, **Then** aquele preset é substituído pela configuração atual e a peça em edição vira o modelo padrão inicial.
5. **Given** o diálogo de novo modelo, **When** o designer cancela, **Then** a peça em edição permanece inalterada e nenhum preset é criado ou sobrescrito.
6. **Given** a peça já está no modelo padrão e sem alterações desde a abertura ou desde o último “novo modelo”, **When** o designer clica em criar novo modelo, **Then** o app pode ir direto ao modelo padrão sem pedir salvamento, ou pedir e permitir descartar sem efeito colateral — em ambos os casos o resultado final é o modelo padrão.

---

### User Story 4 - Reconhecer o preset ativo e o modelo padrão (Priority: P2)

O designer vê no seletor qual preset está ativo. Quando está no modelo padrão ainda sem nome salvo, o seletor deixa claro que não há um preset nomeado selecionado (ou mostra uma opção equivalente a “novo / padrão”).

**Why this priority**: Evita confusão entre “estou editando um preset salvo” e “estou num rascunho novo”.

**Independent Test**: Salvar e selecionar "Ficha ferramentas", depois criar novo modelo (descartando) e confirmar que o seletor deixa de indicar aquele preset como ativo.

**Acceptance Scenarios**:

1. **Given** o designer acabou de carregar "Ficha ferramentas" pelo seletor, **When** observa o seletor, **Then** "Ficha ferramentas" aparece como a opção ativa.
2. **Given** o modelo padrão após “novo modelo”, **When** observa o seletor, **Then** não há um preset nomeado marcado como ativo (ou a opção de modelo novo/padrão está ativa).
3. **Given** um preset ativo, **When** o designer altera um parâmetro, **Then** fica claro que há alterações em relação à última versão salva (por exemplo indicação de estado não salvo), sem apagar o preset da lista.

---

### Edge Cases

- Nome duplicado com diferença só de maiúsculas/minúsculas ou espaços nas pontas: o app trata nomes equivalentes após normalizar espaços e compara sem distinguir maiúsculas, pedindo overwrite quando colidem.
- Armazenamento local indisponível, cheio ou bloqueado pelo navegador: o app informa que não foi possível salvar e mantém a peça em edição; não finge que o preset foi gravado.
- Preset corrompido ou incompatível com uma versão mais nova da ferramenta: o app avisa, não carrega parâmetros inválidos por cima da peça atual sem confirmação, e permite remover o preset problemático da lista.
- Lista vazia: o seletor mostra apenas o estado de modelo novo/padrão; salvar o primeiro preset popula a lista.
- Recarregar a página no meio de edições não salvas: as alterações não salvas podem ser perdidas; apenas presets já confirmados como salvos sobrevivem (salvo se a sessão atual também for persistida — ver Assumptions).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O usuário MUST poder salvar a configuração completa do modelo em edição no armazenamento local do navegador, associada a um nome escolhido por ele.
- **FR-002**: A configuração salva MUST incluir todos os parâmetros que definem a peça em edição (formato, dimensões, acabamento, anel, cores, conteúdo e layout das faces, e demais ajustes já disponíveis na ferramenta), de modo que carregar o preset reconstitui a mesma peça.
- **FR-003**: O usuário MUST poder escolher um preset salvo por meio de um seletor e carregar essa configuração na peça em edição.
- **FR-004**: O usuário MUST poder criar um novo modelo que restaura o modelo padrão inicial da ferramenta (os mesmos valores padrão da abertura pela primeira vez).
- **FR-005**: Ao criar um novo modelo, o app MUST perguntar se o usuário deseja salvar os parâmetros atuais ou descartá-los, e MUST permitir cancelar a ação.
- **FR-006**: Ao salvar (pelo fluxo de salvar ou pelo diálogo de novo modelo / troca de preset), o usuário MUST poder informar um nome novo ou selecionar um nome existente para sobrescrever.
- **FR-007**: Ao sobrescrever um preset existente, o app MUST pedir confirmação explícita antes de substituir a configuração gravada.
- **FR-008**: Nomes de preset MUST ser obrigatórios (não vazios) e únicos na lista após normalização (espaços nas pontas removidos; comparação sem distinguir maiúsculas).
- **FR-009**: Os presets salvos MUST persistir entre sessões no mesmo navegador e origem da ferramenta, sem exigir conta ou servidor.
- **FR-010**: Ao trocar de preset pelo seletor com alterações não salvas na peça atual, o app MUST oferecer salvar, descartar ou cancelar, no mesmo espírito do fluxo de novo modelo.
- **FR-011**: O app MUST indicar qual preset (ou modelo novo/padrão) está ativo e MUST sinalizar quando a peça em edição difere da última versão salva desse preset.
- **FR-012**: O usuário MUST poder remover um preset da lista (sem apagar a peça em edição, a menos que seja o único conteúdo e o usuário confirme um fluxo equivalente a descartar).
- **FR-013**: Se o armazenamento local falhar, o app MUST informar o erro de forma compreensível e MUST NÃO marcar o preset como salvo.

### Key Entities

- **Model Preset**: Configuração nomeada da peça; atributos principais: nome exibido, data/hora da última gravação, e o conjunto completo de parâmetros do modelo.
- **Working Model**: A peça atualmente em edição na ferramenta; pode corresponder a um preset carregado, a um rascunho com alterações não salvas, ou ao modelo padrão novo.
- **Default Model**: Conjunto de parâmetros iniciais da ferramenta (abertura pela primeira vez / “novo modelo zerado”).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em até 30 segundos, um usuário que já montou uma peça consegue salvá-la com um nome e vê-la listada no seletor.
- **SC-002**: Após recarregar a página, 100% dos presets confirmados como salvos na sessão anterior ainda aparecem no seletor e, ao serem carregados, reproduzem a peça salva (mesmos parâmetros observáveis na pré-visualização).
- **SC-003**: Em um teste guiado, o usuário completa o fluxo “novo modelo → salvar com nome novo → editar → selecionar o preset antigo” sem perder o preset antigo e com o novo modelo padrão disponível após o salvamento.
- **SC-004**: Em um teste guiado de overwrite, o usuário sobrescreve um preset existente e, ao recarregá-lo, vê apenas a versão nova (a antiga não reaparece).
- **SC-005**: Em pelo menos 90% das tentativas de troca de preset ou “novo modelo” com alterações pendentes, o usuário consegue escolher salvar, descartar ou cancelar sem ambiguidade (sem perda acidental quando escolhe cancelar).

## Assumptions

- “Modelo zerado padrão” é o mesmo estado inicial documentado na feature base do criador local (valores padrão da primeira abertura).
- Existe uma ação explícita de “Salvar” (ou equivalente) além do diálogo ao criar novo modelo / trocar de preset, para o usuário gravar o trabalho sem precisar começar um modelo novo.
- Remoção de presets está no escopo mínimo (FR-012) para limpar a lista; renomear sem sobrescrever pode ser feito salvando com nome novo e removendo o antigo, e não exige UI dedicada de rename nesta versão.
- A peça em edição com alterações não salvas não é automaticamente preservada ao fechar a aba; apenas presets confirmados como salvos sobrevivem. Persistência automática do rascunho atual fica fora do escopo desta feature.
- Presets são por navegador e por origem da ferramenta; não há sincronização entre dispositivos nem exportação/importação de arquivo nesta versão.
- Não há limite rígido de quantidade de presets além do espaço disponível no armazenamento local do navegador; se o espaço acabar, aplica-se FR-013.
- A câmera / ângulo da pré-visualização não faz parte do preset; ao carregar um preset, a peça muda e o enquadramento segue as regras já existentes da ferramenta (incluindo controle inteligente de câmera, se ativo).
