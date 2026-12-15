# Feature Specification: Largura e altura independentes da face

**Feature Branch**: `004-independent-dimensions`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "até então conseguimos criar tokens/moedas/fichas com tamanho simétrico, ou seja, o padrão é 32mm de largura e altura da peça. Vamos permitir agora que o usuario possa informar valores distintos para largura e altura, assim, será possível criar novas forma como retângulos, ovais, etc"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Definir largura e altura da face (Priority: P1)

O designer deixa de usar um único tamanho para a face. Informa a largura e a altura em separado e vê a peça ficar retangular ou oval, em vez de sempre quadrada ou redonda.

**Why this priority**: Sem as duas medidas, a ferramenta só produz faces simétricas. Retângulo e oval são o resultado que o designer pede.

**Independent Test**: Abrir a ferramenta, mudar só a altura da face para 18 mm e deixar a largura em 32 mm. A pré-visualização e o arquivo baixado mostram um retângulo ou um oval, conforme o contorno, com 32 mm por 18 mm.

**Acceptance Scenarios**:

1. **Given** a ferramenta aberta pela primeira vez, **When** o designer não altera nada, **Then** a largura e a altura da face são 32 mm, a peça continua simétrica e a legenda mostra 32 × 32 mm antes da altura total.
2. **Given** o contorno quadrado, **When** o designer informa largura 48 mm e altura da face 24 mm, **Then** a pré-visualização e o arquivo baixado são um retângulo de 48 mm por 24 mm.
3. **Given** o contorno circular, **When** o designer informa largura 40 mm e altura da face 22 mm, **Then** a pré-visualização e o arquivo baixado são um oval de 40 mm por 22 mm.
4. **Given** largura e altura da face iguais, **When** o designer observa a peça, **Then** o contorno volta a ser o simétrico de hoje para aquele formato.
5. **Given** uma das duas medidas vazia, negativa ou fora de 18 mm a 250 mm, **When** o designer confirma o valor, **Then** essa medida permanece no último valor válido e a outra medida não muda.

---

### User Story 2 - Esticar os demais contornos (Priority: P2)

O designer aplica a mesma liberdade aos outros contornos. Triângulo, pentágono, hexágono, heptágono e octágono passam a caber no retângulo formado pela largura e pela altura da face.

**Why this priority**: O retângulo e o oval já entregam as formas novas mais pedidas. Esticar os outros contornos completa o conjunto sem um segundo conceito de tamanho.

**Independent Test**: Com largura 50 mm e altura da face 30 mm, percorrer triângulo, pentágono, hexágono, heptágono e octágono. Cada contorno ocupa 50 mm por 30 mm e o anel acompanha a borda.

**Acceptance Scenarios**:

1. **Given** largura e altura da face diferentes, **When** o designer escolhe triângulo, pentágono, hexágono, heptágono ou octágono, **Then** esse contorno preenche o retângulo dessas duas medidas.
2. **Given** o anel ligado, **When** a face deixa de ser simétrica, **Then** o anel segue a nova borda, por dentro dela, com a largura de anel escolhida.
3. **Given** texto, ícone, código ou desenho na face, **When** a largura e a altura da face mudam, **Then** o conteúdo permanece na área útil deixada pelo afastamento, medido a partir de cada borda externa.
4. **Given** as duas faces da peça, **When** o designer altera a largura ou a altura da face, **Then** as duas faces usam o mesmo contorno e as mesmas duas medidas.

---

### User Story 3 - Conferir código e texto na face alongada (Priority: P3)

O designer confere um código ou um texto longo numa face que não é quadrada. O código só segue se couber na área útil. O texto quebra nos espaços pela largura e pode passar da borda se ainda não couber.

**Why this priority**: A face alongada já vale sem código. Estas regras evitam um código ilegível e preservam o texto longo que a ferramenta já aceita.

**Independent Test**: Num oval de 250 mm por 18 mm, tentar um código e ver o bloqueio se o módulo não couber. Num retângulo de 48 mm por 32 mm, escrever uma frase com espaços e ver a quebra pela largura.

**Acceptance Scenarios**:

1. **Given** um código na face, **When** a área útil deixa de ser quadrada, **Then** a verificação usa essa área retangular. O módulo precisa caber na largura útil e na altura útil.
2. **Given** um código reprovado porque um dos lados é curto demais, **When** o tamanho sugerido ainda cabe em 250 mm, **Then** o designer pode aplicar esse tamanho ao lado que impede a leitura. Se o lado exigido passar de 250 mm, a ferramenta não oferece aplicá-lo.
3. **Given** um texto com espaços, **When** a linha não cabe na largura útil, **Then** a quebra ocorre no espaço. Uma palavra sem espaço que ainda passe da borda continua na peça.
4. **Given** a espessura e o relevo já escolhidos, **When** só a largura ou a altura da face muda, **Then** a altura total anunciada não muda por causa dessas duas medidas.

---

### Edge Cases

- Largura 18 mm e altura da face 250 mm, e o inverso, produzem uma face válida e alongada.
- Os dois campos rejeitam, cada um, valor vazio, não numérico, negativo ou fora de 18 mm a 250 mm, sem alterar o outro campo.
- Voltar as duas medidas para o mesmo número restaura o contorno simétrico daquele formato.
- Anel, recuo e afastamento continuam limitados para não cruzar a área útil. Numa face estreita, o anel não sai da borda.
- Texto que passa da borda depois da quebra nos espaços permanece visível na peça.
- Código em face estreita demais continua sem download até a correção, e a mensagem explica o motivo.
- A espessura, o relevo de cada face e o modo espelho não passam a ter largura ou altura próprias.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A ferramenta MUST permitir informar a largura da face e a altura da face como duas medidas independentes, em milímetros.
- **FR-002**: Cada medida MUST aceitar de 18 mm a 250 mm, em passos de 1 mm. O valor inicial de cada uma MUST ser 32 mm.
- **FR-003**: Com as duas medidas iguais, a peça MUST continuar simétrica, como a ficha atual do mesmo contorno e da mesma medida.
- **FR-004**: Com o contorno quadrado e medidas diferentes, a peça MUST ser um retângulo com essas duas medidas. Com o contorno circular e medidas diferentes, a peça MUST ser um oval com essas duas medidas.
- **FR-005**: Triângulo, pentágono, hexágono, heptágono e octágono MUST ocupar o retângulo formado pela largura e pela altura da face.
- **FR-006**: A espessura MUST continuar uma medida própria, de 1,6 mm a 8 mm. A altura total anunciada MUST continuar sendo a espessura mais o relevo de cada face em relevo, sem somar a altura da face.
- **FR-007**: A legenda da pré-visualização MUST mostrar largura da face × altura da face × altura total, em milímetros. O arquivo baixado MUST usar essas mesmas medidas de face.
- **FR-008**: O anel MUST seguir a borda do novo contorno, por dentro dela. Largura, recuo e afastamento MUST continuar medidos a partir da borda externa e MUST preservar área útil.
- **FR-009**: Texto, ícone, código e desenho MUST permanecer na área útil das duas faces. As duas faces MUST compartilhar a mesma largura e a mesma altura de face.
- **FR-010**: No texto, a quebra de linha MUST ocorrer nos espaços para caber na largura útil. Uma palavra sem espaço que ultrapasse a borda MUST continuar na peça. O campo de texto MUST NOT limitar a quantidade de caracteres.
- **FR-011**: A verificação de um código MUST usar a área útil retangular. O módulo MUST caber na largura útil e na altura útil. As demais regras de bloqueio do código MUST permanecer as atuais.
- **FR-012**: Quando o tamanho sugerido para destravar o código couber em 250 mm, a ferramenta MUST permitir aplicá-lo à medida que impede a leitura. Um tamanho acima de 250 mm MUST NOT ser oferecido.
- **FR-013**: Valor inválido numa medida MUST deixar essa medida no último valor válido e MUST NOT alterar a outra medida.

### Key Entities

- **Face da peça**: Largura e altura, em milímetros, compartilhadas pelas duas faces. O contorno escolhido é desenhado dentro dessas duas medidas.
- **Peça**: Continua com formato, espessura, cores, modo espelho e as duas faces. A largura e a altura da face passam a ser duas propriedades da peça, no lugar do tamanho único.
- **Área útil**: Retângulo interno deixado pelo afastamento do conteúdo e pelo anel, usado pelo texto, ícone, código e desenho.
- **Altura total**: Espessura da base mais o relevo de cada face cujo estilo é relevo. Independente da altura da face.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um designer sai da peça inicial, define largura 48 mm e altura da face 24 mm no contorno quadrado, e baixa um retângulo com essas medidas em menos de 2 minutos.
- **SC-002**: Em uma revisão lado a lado, círculo com medidas diferentes produz um oval reconhecível, e quadrado com medidas diferentes produz um retângulo reconhecível, na pré-visualização e no arquivo baixado.
- **SC-003**: Com as duas medidas em 32 mm, a face e a altura total coincidem com a ficha simétrica atual em 100% de uma lista com os sete contornos.
- **SC-004**: 100% dos códigos cujo módulo não cabe na largura útil ou na altura útil ficam sem download até a correção.
- **SC-005**: Uma frase com espaços que não cabe numa linha quebra no espaço. Uma palavra única mais larga que a face permanece na peça, podendo passar da borda, em 100% dos casos dessa lista.

## Assumptions

- "Altura" no pedido é a segunda medida da face, o lado que hoje acompanha a largura nos 32 mm. A espessura e a altura total do relevo continuam como estão.
- A largura e a altura da face vão de 18 mm a 250 mm, de 1 em 1 mm, começando em 32 mm. O teto de 250 mm é o lado da mesa de impressão. A espessura permanece de 1,6 mm a 8 mm.
- Não entram contornos novos na lista. Retângulo e oval são o quadrado e o círculo com medidas diferentes. Os outros cinco contornos apenas se esticam para o mesmo retângulo.
- Largura e altura da face são da peça inteira. As duas faces, o anel e o modo espelho usam essas mesmas medidas.
- O texto longo continua quebrando nos espaços e pode passar da borda, como na ferramenta atual. A largura útil passa a ser a referência dessa quebra.
- A legenda do código permanece com o limite atual de 12 caracteres. O texto da face não tem limite de quantidade.
- O catálogo de cores, os estilos de detalhe e os arquivos baixados continuam os atuais. Só o contorno da face muda com as duas medidas.
