# Contract: geometria redimensionada

Complementa `specs/005-custom-element-placement/contracts/placed-geometry.md`.

## Ordem

1. `contentContours` gera o desenho na caixa do afastamento, centrado, como hoje.
2. `scaleContours` aplica `scaleX` em X e `scaleY` em Y.
3. O deslocamento confirmado translada esse resultado. Na face oposta, `mirrorPointsX` continua depois da translação.
4. `scaleX` 1 e `scaleY` 1 produzem o mesmo contorno de hoje para o mesmo afastamento.

## Limites

1. A caixa escalada tem cada lado alterado com pelo menos 1 mm, quando o desenho natural tem essa extensão.
2. Todos os pontos escalados e transladados passam em `contoursFit` contra `profilePoints`, com a folga de 0,05 mm já usada.
3. Se o pedido não cabe, fica o maior passo entre o tamanho atual e o pedido que ainda cabe.
4. Encolher a face repete esse limite e pode reduzir a escala. Não cria um lado abaixo de 1 mm.

## Código

O módulo impresso é o menor entre o lado horizontal escalado e o lado vertical escalado, dividido pela extensão do símbolo. Escala 1 não muda o módulo atual. Módulo abaixo de 1,26 mm continua bloqueando aquele elemento.
