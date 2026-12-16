# Feature Specification: Duplicar elementos da ficha

**Feature Branch**: `008-duplicate-face-elements`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Adicione um menu de contexto no controle do elemento (o que mostra o número e o tipo, como \"1 Texto\") que permite duplicar o elemento com os mesmos parâmetros de configuração. Adicione também outra opção para duplicar o elemento para a outra face."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Repetir um elemento na mesma face (Priority: P1)

O designer já configurou um texto, um ícone, um código ou um desenho e quer outro igual na mesma face, sem redigitar o conteúdo nem refazer fonte, tamanho e lugar. Abre o menu de contexto no controle numerado desse elemento e escolhe Duplicar. A face ganha uma cópia com os mesmos parâmetros, selecionada, para ele afastar em seguida se as duas marcas se sobrepuserem.

**Why this priority**: Hoje um elemento novo nasce vazio, centralizado e no afastamento padrão. Refazer uma marca já pronta é o trabalho que a duplicação elimina.

**Independent Test**: Na face principal, deixar o texto "+10" numa fonte escolhida, fora do centro e com largura diferente da altura. Abrir o menu de contexto em "1 Texto", escolher Duplicar e ver "2 Texto" selecionado, com a mesma letra, o mesmo lugar e o mesmo tamanho. Mudar só o texto da cópia para "+20" e confirmar que o original continua "+10".

**Acceptance Scenarios**:

1. **Given** uma face com um elemento, **When** o designer abre o menu de contexto no controle que mostra o número e o tipo desse elemento, **Then** o menu oferece Duplicar e Duplicar na outra face.
2. **Given** esse menu aberto, **When** o designer escolhe Duplicar, **Then** a face ganha um elemento novo, logo depois do original na lista, com o mesmo tipo, o mesmo conteúdo, a mesma fonte, o mesmo afastamento, o mesmo lugar em relação ao centro e a mesma largura e altura já confirmadas.
3. **Given** a cópia recém-criada, **When** o designer olha a lista e a vista de cima, **Then** a cópia está selecionada, aparece por cima do original no trecho em que os dois se cruzam, e a pré-visualização mostra as duas marcas iguais até que uma delas seja alterada.
4. **Given** a cópia e o original, **When** o designer muda o texto, a fonte, o afastamento, o lugar ou o tamanho de um deles, **Then** o outro permanece como estava.
5. **Given** o menu aberto, **When** o designer fecha o menu sem escolher, **Then** a face continua com os mesmos elementos.
6. **Given** a face já com seis elementos, **When** o designer abre o menu de um deles, **Then** Duplicar fica indisponível e a ferramenta explica que uma face aceita até seis elementos. A lista não muda.

---

### User Story 2 - Levar o mesmo elemento para a outra face (Priority: P2)

O designer quer a mesma marca do outro lado da ficha, sem copiar a face inteira e sem ligar o modo espelho. No menu de contexto, escolhe Duplicar na outra face. A face de origem fica como estava. A outra face recebe uma cópia com os mesmos parâmetros do elemento, e a edição passa para essa cópia.

**Why this priority**: Repetir na mesma face já entrega a cópia local. Levar a marca para o outro lado evita reeditar conteúdo, fonte, tamanho e lugar numa face que pode ter anel e estilo diferentes.

**Independent Test**: Com o modo espelho desligado, configurar um ícone na face principal e um texto diferente na face oposta. Duplicar o ícone na outra face. A principal continua só com o ícone. A oposta fica com o texto antigo e, por cima, o mesmo ícone, no mesmo lugar em relação ao centro. O anel e o estilo de cada face permanecem os que já tinham.

**Acceptance Scenarios**:

1. **Given** o modo espelho desligado e a outra face com menos de seis elementos, **When** o designer escolhe Duplicar na outra face, **Then** a face de origem não muda e a face de destino ganha, no fim da lista, um elemento com o mesmo tipo, conteúdo, fonte, afastamento, lugar em relação ao centro e tamanho confirmado.
2. **Given** a cópia criada na outra face, **When** a duplicação termina, **Then** a ferramenta passa a editar a face de destino e deixa essa cópia selecionada. Texto e código continuam legíveis ao olhar essa face por fora.
3. **Given** anel, estilo e altura de detalhe diferentes em cada face, **When** o elemento é duplicado na outra face, **Then** a cópia usa o anel, o estilo e a altura da face de destino. A face de origem conserva os dela.
4. **Given** a outra face já com seis elementos, **When** o designer abre o menu na face de origem, **Then** Duplicar na outra face fica indisponível e a explicação nomeia o limite dessa face. Nenhum elemento é criado em lado nenhum.
5. **Given** a cópia na face de destino e o original na face de origem, **When** o designer altera um deles, **Then** o outro permanece como estava.

---

### User Story 3 - Conviver com o modo espelho e com o limite da face (Priority: P3)

Com o modo espelho ligado, duplicar na face principal continua repetindo a lista inteira do outro lado, como já acontece ao adicionar um elemento. O comando de levar o elemento só para a outra face não é oferecido como ação, porque esse lado não se edita sozinho. Com o espelho desligado, duplicar numa face não mexe na outra, e o teto de seis vale para a face que receberia a cópia.

**Why this priority**: A cópia só fica segura depois que o espelho e o teto de seis, que já existem, continuam previsíveis. Sem isso, a segunda face poderia divergir com o espelho ligado ou passar de seis elementos.

**Independent Test**: Ligar o espelho, duplicar o texto da face principal e ver o mesmo par nas duas faces. Confirmar que Duplicar na outra face está indisponível. Desligar o espelho, duplicar só na principal e ver a oposta permanecer no par que o espelho tinha deixado.

**Acceptance Scenarios**:

1. **Given** o modo espelho ligado, **When** o designer duplica um elemento na face principal, **Then** a face oposta passa a ter a mesma lista, na mesma ordem, com o mesmo conteúdo, a mesma fonte, o mesmo afastamento, os mesmos lugares e os mesmos tamanhos, e o texto e o código continuam legíveis por fora.
2. **Given** o modo espelho ligado, **When** o designer abre o menu de contexto, **Then** Duplicar na outra face fica indisponível e a ferramenta explica que a outra face já repete a face principal.
3. **Given** o modo espelho desligado, **When** o designer duplica um elemento na face em edição, **Then** a outra face permanece com a lista que tinha.
4. **Given** cinco elementos na face em edição e seis na outra, com o espelho desligado, **When** o designer abre o menu, **Then** Duplicar está disponível e Duplicar na outra face está indisponível.
5. **Given** o modo espelho ligado e a face principal já com seis elementos, **When** o designer abre o menu, **Then** Duplicar fica indisponível e as duas faces continuam com seis.

---

### Edge Cases

- O menu de contexto existe em cada controle numerado de elemento. O controle de adicionar elemento não abre esse menu.
- Duplicar um texto vazio cria outro texto vazio, sem desenhar letras e sem impedir a exportação.
- Duplicar um código, um emoji ou um desenho inválido cria outra cópia inválida. A exportação continua bloqueada, e a mensagem nomeia a face e o elemento novo, mesmo que o original também esteja inválido.
- A cópia de um código que pode ser exportado tem a própria referência plana, identificada pela face e pelo elemento.
- A cópia nasce por cima do original na vista de cima. Não há deslocamento automático para separar as duas marcas. O designer usa o reposicionamento que já existe.
- Se o lugar ou o tamanho copiados deixarem de caber na face de destino, a cópia é trazida para dentro pelas regras já em vigor, sem sair do contorno e sem ficar abaixo do mínimo já aceito. Se só couber no centro, fica no centro.
- Anel, estilo e altura de detalhe não viajam com o elemento. Afastamento, lugar e tamanho viajam.
- Fechar o menu sem escolher, ou acionar um comando indisponível, não cria elemento e não muda a seleção.
- Remover o original depois da cópia conserva a cópia. Remover a cópia conserva o original.
- Dois downloads seguidos não misturam a lista antiga com a nova. Cada arquivo usa os elementos visíveis no momento do clique.
- Enquanto a pré-visualização não está pronta, o download não produz arquivo.
- Fechar ou recarregar a ferramenta descarta originais e cópias, junto com o restante da peça. Nada disso sai do computador.
- Ligar o espelho depois de uma duplicação substitui a face oposta pela lista atual da face principal. Desligar o espelho não recupera o que havia na face oposta antes dessa substituição.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada controle numerado de elemento MUST oferecer um menu de contexto com os comandos Duplicar e Duplicar na outra face. O controle de adicionar elemento MUST NOT oferecer esse menu.
- **FR-002**: Fechar o menu sem escolher um comando MUST deixar a peça como estava.
- **FR-003**: Duplicar MUST criar, na mesma face e logo depois do original, um elemento novo com o mesmo tipo, o mesmo conteúdo, a mesma fonte, o mesmo afastamento, o mesmo lugar em relação ao centro e a mesma largura e altura já confirmadas. A cópia MUST ficar selecionada e MUST aparecer por cima do original onde os dois se cruzam.
- **FR-004**: A cópia MUST ser um elemento independente. Alterar tipo, conteúdo, fonte, afastamento, lugar ou tamanho de um MUST NOT alterar o outro, exceto quando o modo espelho já reaplicar a face principal inteira na face oposta.
- **FR-005**: Com o modo espelho desligado, Duplicar na outra face MUST acrescentar essa mesma cópia ao fim da lista da outra face, MUST deixar a face de origem intacta, MUST passar a edição para a face de destino e MUST deixar a cópia selecionada. Texto e código MUST permanecer legíveis ao olhar a face de destino por fora.
- **FR-006**: Anel, estilo de detalhe e altura de detalhe MUST permanecer os da face que recebe a cópia. A duplicação MUST NOT copiar esses ajustes de uma face para a outra.
- **FR-007**: Uma face MUST continuar limitada a seis elementos. O comando cujo destino já tem seis MUST ficar indisponível, MUST explicar o limite e MUST NOT criar elemento em nenhuma face.
- **FR-008**: Com o modo espelho ligado, Duplicar na face principal MUST fazer a face oposta repetir a lista resultante, na mesma ordem e com os mesmos parâmetros de cada elemento. Duplicar na outra face MUST ficar indisponível, com a explicação de que a outra face já repete a face principal.
- **FR-009**: Com o modo espelho desligado, duplicar numa face MUST NOT alterar a lista da outra face.
- **FR-010**: A cópia MUST obedecer às cotas e às verificações já em vigor para um elemento. Um elemento inválido duplicado MUST continuar bloqueando a exportação, e a mensagem MUST nomear a face e o elemento.
- **FR-011**: Cada código exportável, original ou cópia, MUST ter a própria referência plana, identificada pela face e pelo elemento.
- **FR-012**: A ferramenta MUST continuar no computador do designer. Fechar ou recarregar MUST descartar originais e cópias junto com a peça.
- **FR-013**: Enquanto a pré-visualização não está pronta, o download MUST NOT gerar arquivo. Cada download MUST refletir os elementos visíveis no momento do clique.

### Key Entities

- **Peça**: Formato, medidas, espessura, cores, modo espelho, face principal e face oposta.
- **Face**: Lista ordenada de zero a seis elementos, anel, estilo do detalhe e altura do detalhe. Esses três ajustes não fazem parte do elemento duplicado.
- **Elemento**: Tipo, conteúdo, fonte, afastamento, lugar em relação ao centro e tamanho confirmado. A duplicação cria outro elemento com esses parâmetros e com identidade própria.
- **Menu de contexto do elemento**: Comandos Duplicar e Duplicar na outra face, abertos a partir do controle numerado daquele elemento.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer duplica um texto já configurado e reconhece a segunda marca, com a mesma letra e o mesmo lugar, na pré-visualização em menos de 30 segundos na primeira tentativa.
- **SC-002**: Em 10 duplicações cobrindo texto, ícone, código e desenho, 100% das cópias coincidem com o original em tipo, conteúdo, fonte, afastamento, lugar e tamanho confirmado. Uma edição posterior em um deles deixa o outro intacto em 100% dos casos.
- **SC-003**: Com o modo espelho desligado, em 10 duplicações para a outra face, a face de origem permanece intacta e a face de destino mostra a cópia em 100% dos casos. O designer passa a editar essa cópia ao fim do comando.
- **SC-004**: Em todas as tentativas com a face de destino já em seis elementos, nenhum elemento novo aparece e a ferramenta explica o limite.
- **SC-005**: Com o modo espelho ligado, em 10 duplicações na face principal, a face oposta mostra a mesma lista em 100% dos casos, e o comando de duplicar só na outra face permanece indisponível.
- **SC-006**: 100% das peças com uma cópia inválida ficam sem download até a correção, e a mensagem nomeia a face e o elemento.
- **SC-007**: Durante a duplicação e a exportação, nenhum desenho, credencial de rede ou arquivo precisa sair do computador do designer.

## Assumptions

- O público continua sendo uma pessoa só, no navegador do próprio computador, desenhando fichas, moedas e tokens. Não há conta, projeto salvo nem várias peças na mesma mesa. Originais e cópias duram a sessão, como o restante da peça.
- Esta versão parte da peça de duas faces, do modo espelho, da lista de até seis elementos por face, da fonte por elemento e do tamanho confirmado por elemento. Duplicar não cria um sétimo elemento e não cria uma terceira face.
- "Os mesmos parâmetros de configuração" são os do elemento: tipo, conteúdo, fonte, afastamento, lugar em relação ao centro e largura e altura já confirmadas. Anel, estilo e altura de detalhe continuam da face que recebe a cópia.
- A cópia ocupa o mesmo lugar do original. A sobreposição é aceita, como já acontece com dois elementos centralizados. Separar as marcas continua no reposicionamento existente. Não há deslocamento automático nem vínculo de edição entre original e cópia.
- Na mesma face, a cópia entra logo depois do original e fica selecionada. Na outra face, entra no fim da lista, a edição muda para essa face e a cópia fica selecionada, para o designer ver o resultado.
- Com o modo espelho ligado, a outra face não se edita sozinha. Duplicar na face principal já a repete do outro lado. Por isso Duplicar na outra face fica indisponível enquanto o espelho está ligado, em vez de desligar o espelho ou criar uma diferença entre as faces.
- O menu fecha sem efeito quando o designer desiste. Um comando indisponível não cria elemento.
- Duplicar a face inteira de uma vez, duplicar vários elementos numa seleção, reordenar pelo menu, desfazer, gravar a peça para outra sessão e copiar anel ou estilo junto com o elemento ficam fora desta versão.
