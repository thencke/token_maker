# Research: Redimensionar os elementos da ficha

Decisões para implementar `specs/006-resize-face-elements/spec.md` na janela de posicionamento já existente. Nenhuma biblioteca nova.

## 1. Duas escalas em volta do centro do desenho

- **Decision**: `FaceElement` ganha `scaleX` e `scaleY`, as duas em 1. O contorno nasce como hoje, na caixa do afastamento e centrado na origem. `scaleContours` multiplica X por `scaleX` e Y por `scaleY` antes do deslocamento. Escala 1 deixa o desenho idêntico ao de hoje. Editar `contentPaddingMm` grava de novo `scaleX` 1 e `scaleY` 1 naquele elemento.
- **Rationale**: A spec pede largura e altura independentes e, ao mesmo tempo, que o afastamento continue definindo o tamanho uniforme. Esticar o contorno já centrado muda o desenho sem refazer a quebra do texto.
- **Alternatives considered**: Guardar largura e altura em milímetros no lugar da escala rejeitado porque o afastamento já produz a caixa e a escala 1 é o caso atual. Refluir o texto ao mudar só a largura rejeitado porque a alça lateral estica o desenho que já está na face.

## 2. Alças com o lado oposto parado

- **Decision**: A moldura usa a caixa do contorno já escalado e deslocado. Alças `e` e `w` mudam `scaleX`. Alças `n` e `s` mudam `scaleY`. Alças `ne`, `nw`, `se` e `sw` mudam as duas no mesmo gesto, cada uma seguindo o ponteiro, sem igualar a razão antiga. O lado ou canto que não está na alça permanece na mesma coordenada da face, e o `offsetXmm` / `offsetYmm` é recalculado para isso. O lado alterado não desce de 1 mm. Se o resultado sairia do contorno, a ferramenta fica no maior passo, entre o tamanho atual e o pedido, em que `contoursFit` ainda passa.
- **Rationale**: A spec descreve a moldura de oito alças e o canto oposto parado. O limite de 1 mm e o contorno externo já estão na spec. A busca do maior passo reutiliza o teste de interior de `placement.ts`.
- **Alternatives considered**: Travar a proporção na alça de canto rejeitado pela spec. Redimensionar em volta do centro, movendo os dois lados, rejeitado porque o lado oposto deve ficar parado.

## 3. Confirmar, espelho e código

- **Decision**: A janela guarda escala e lugar no rascunho. Confirmar grava os dois. Cancelar descarta. Com o espelho ligado, o rascunho da face principal continua sendo copiado para a oposta, agora com as escalas. `evaluateQr` mede o módulo em `min(ladoEncaixado * scaleX, ladoEncaixado * scaleY) / extensão`. Com as duas escalas em 1, o número coincide com o de hoje. `fitDesign` reduz a escala e o lugar até caber quando a face encolhe, sem deixar o lado alterado abaixo de 1 mm.
- **Rationale**: A spec separa o gesto da gravação, copia o tamanho no espelho e bloqueia o código que ficou pequeno demais. O módulo precisa enxergar a escala, senão um código encolhido continuaria aprovado.
- **Alternatives considered**: Aplicar a escala só na janela e não no sólido rejeitado porque o arquivo baixado tem de mostrar o novo tamanho. Manter o módulo preso ao afastamento rejeitado pelo mesmo motivo.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece no contexto técnico. A constituição do repositório continua um modelo não ratificado e não adiciona restrição.
