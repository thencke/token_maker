# Research: Largura e altura independentes da face

Decisões para implementar `specs/004-independent-dimensions/spec.md` no criador local já existente. Nenhuma biblioteca nova.

## 1. Duas medidas no lugar do tamanho único

- **Decision**: `TokenDesign.sizeMm` sai. Entram `widthMm` e `heightMm`, ambas de 18 a 250, passo 1, valor inicial 32. A espessura continua de 1,6 a 8 mm. `isValidSize` passa a aceitar até 250. Um valor inválido numa medida não altera a outra.
- **Rationale**: A spec troca o tamanho simétrico por largura e altura da face. O teto de 250 mm é o lado da mesa de impressão. Começar as duas em 32 mm preserva a ficha atual.
- **Alternatives considered**: Manter `sizeMm` e acrescentar só uma razão de aspecto rejeitado porque o designer informa as duas medidas em milímetros. Teto livre, sem 250 mm, rejeitado porque a peça precisa caber na mesa.

## 2. Contorno esticado

- **Decision**: `profilePoints` recebe largura e altura. O círculo vira elipse com raios `widthMm / 2` e `heightMm / 2`. Os polígonos atuais são gerados como hoje e depois escalados no eixo X até a largura e no eixo Y até a altura, em separado. O quadrado de hoje já tem lados paralelos aos eixos, então a escala separada produz um retângulo. Com as duas medidas iguais, a caixa do contorno continua quadrada, como agora.
- **Rationale**: A spec pede oval a partir do círculo, retângulo a partir do quadrado, e os outros cinco contornos ocupando o mesmo retângulo. Não há formato novo na lista.
- **Alternatives considered**: Trocar o quadrado por um retângulo só quando as medidas diferem, com outro desenho de vértices, rejeitado porque o salto de orientação ao mudar 1 mm seria visível. Um oitavo botão "retângulo" ou "oval" rejeitado pela spec.

## 3. Anel e área útil

- **Decision**: O anel não usa mais uma escala única baseada em `sizeMm`. O contorno externo do anel é a face encolhida em `insetMm` dos dois lados de cada eixo. O contorno interno encolhe mais `widthMm` do anel, também nos dois eixos. A área útil do conteúdo é `widthMm - 2 * contentPaddingMm` por `heightMm - 2 * contentPaddingMm`, com mínimo de 0,6 mm em cada eixo. A validação do anel usa o menor eixo: o anel e o afastamento precisam caber em `min(widthMm, heightMm) / 2`.
- **Rationale**: Uma escala única deixaria a margem maior no lado longo. A spec mede largura, recuo e afastamento a partir de cada borda externa.
- **Alternatives considered**: Inset só no eixo menor rejeitado porque a borda longa ficaria sem a mesma folga em milímetros.

## 4. Texto e código

- **Decision**: A quebra do texto usa a largura útil. O bloco só aumenta de tamanho quando ainda cabe na largura útil e na altura útil; se não cabe, permanece e pode passar da borda. O módulo do código é o menor entre a largura útil e a altura útil, dividido pelo símbolo. `minimumSizeMm` deixa de ser um único número até 80. A verificação oferece, para cada eixo curto, a medida da face necessária, só quando ela é no máximo 250. Aplicar grava essa medida no eixo correspondente.
- **Rationale**: A spec manda quebrar nos espaços pela largura, deixar a palavra longa escapar, e exigir que o módulo caiba nos dois lados da área útil. O botão de tamanho sugerido não pode mais escrever um único `sizeMm`.
- **Alternatives considered**: Continuar encaixando o texto inteiro no retângulo, encolhendo até caber, rejeitado porque a palavra sem espaço deve poder passar da borda. Sugerir sempre os dois eixos juntos rejeitado quando só um lado impede a leitura.

## 5. Mesa de 250 mm

- **Decision**: O 3MF deixa de somar um deslocamento fixo de 120 mm. A peça centrada na origem é deslocada para o centro de uma mesa de 250 mm: cada eixo ganha `125`. Uma face de 250 mm fica de 0 a 250. Uma face de 32 mm fica centrada. A altura Z e o assentamento na mesa não mudam.
- **Rationale**: Com o deslocamento atual, uma peça de 250 mm atravessa a origem da mesa e sai da área útil. O limite da spec é justamente essa mesa.
- **Alternatives considered**: Manter o deslocamento de 120 mm e recusar peças acima de ~200 mm rejeitado pelo teto de 250 mm. Encostar toda peça no canto 0,0 rejeitado porque as fichas pequenas ficariam fora do centro que o fluxo atual usa.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece no contexto técnico. A constituição do repositório continua um modelo não ratificado e não adiciona restrição.
