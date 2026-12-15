# Contract: geometria posicionada

A peça continua um sólido das duas faces. Este contrato cobre onde cada elemento fica.

## Contorno de um elemento

1. `contentContours(content, usableWidth, usableHeight)` permanece centrado na origem. `usableWidth` e `usableHeight` usam o `contentPaddingMm` daquele elemento, como em [data-model.md](../data-model.md).
2. A posição confirmada translada todos os pontos por `offsetXmm` e `offsetYmm`.
3. Na face oposta, depois da translação, `mirrorPointsX` continua invertendo X para o texto ficar legível por fora. O deslocamento guardado já está no olhar de fora, então a vista de cima da janela não aplica esse espelhamento de novo.

## Limite

1. O polígono limite é `profilePoints(shape, widthMm, heightMm, cornerRadiusMm)`.
2. Um ponto cabe quando o teste de interior o encontra a não menos de 0,05 mm para dentro da borda.
3. O deslocamento confirmado é o maior fator `t` em `[0, 1]` tal que `(offsetXmm * t, offsetYmm * t)` cabe. Se `t = 0` é o único valor e o próprio centro não cabe, o elemento fica em `0, 0` e a janela o marca como travado.
4. Mudar formato, largura, altura ou afastamento repete esse limite antes de reconstruir o sólido. O anel não participa do teste.

## União da face

1. Cada elemento com contorno vira uma seção. A seção da face é a união dessas seções com a banda do anel, quando o anel está ligado.
2. Essa seção única é extrudada na altura de detalhe da face, no relevo, nivelado ou baixo-relevo já existentes. Cruzar dois elementos não soma outra altura.
3. Elemento sem contorno (texto vazio ou desenho vazio) não entra na união e não impede a exportação por si só.
4. Um único elemento com deslocamento `0, 0` e o afastamento de hoje produz a mesma marcação centralizada de hoje para o mesmo conteúdo e o mesmo tamanho de face.

## Referência plana do código

1. SVG e PNG de um elemento código não incluem o deslocamento nem os outros elementos. São o símbolo daquele elemento, como a referência plana atual.
2. O nome do arquivo identifica a face e o índice do elemento na lista, começando em 1.
