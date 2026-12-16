# Contract: letra impressa

A geometria continua saindo de `contentContours`. Este contrato fixa a letra e a medição.

## Contorno

1. `font` sem `remoteFont` usa o arquivo da lista, ou a matriz de pontos quando `font` é `dots`.
2. `remoteFont` presente usa o TTF da variante. O avanço da linha segue essa fonte.
3. Caractere cujo glifo não tem contorno é desenhado com a Sans suave, na mesma altura, e o restante da palavra permanece na fonte pedida.
4. Quebra em espaços, caixa do afastamento, escala e espelho permanecem as regras atuais. O espelho deixa o texto legível por fora.
5. Relevo, nível e baixo-relevo mudam a união com a base, não o desenho da letra.

## Métrica

`measurePrint(contours)` interpreta as coordenadas como milímetros.

1. Raster nonzero a 16 px/mm.
2. Distância chanfrada do pixel de tinta até o fundo.
3. Pixel medial: tinta, distância maior ou igual à dos quatro vizinhos ortogonais, distância de pelo menos 2 px.
4. `strokeMm` é o percentil 20, do menor para o maior, de `2 × distância / 16` nesses pixels.
5. `counterMm` é o menor `2 × maior distância interna / 16` entre buracos que não tocam a borda da amostra. Sem buraco, o campo fica ausente.
6. `islandMm` é o menor lado, em milímetros, da caixa de cada componente 4-conectado. Sem ilha, fica ausente.

## Aceite das oito fontes

Para cada fonte nova, desenhar H, A, O e 8 com a altura da caixa de H igual a 6 mm.

1. `strokeMm` ≥ 0,4.
2. Se houver `counterMm`, ele é ≥ 0,5.
3. Em `stencil`, `islandMm` de "A" e de "O" é ≥ 0,8.
4. O texto "Ação +10" produz um retângulo diferente, até duas casas, do mesmo texto nas outras treze fontes de arquivo. A matriz de pontos não entra nessa comparação de retângulo.
5. Nenhum caractere do conjunto garantido sai sem contorno.

## Aviso

A medição do aviso usa o contorno do elemento depois da escala, no tamanho em que ele está na face. Dispara se `strokeMm` < 0,4 ou `counterMm` < 0,5.
