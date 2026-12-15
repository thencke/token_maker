# Contract: contorno da face

Uma peça. A caixa da face no plano é `widthMm` por `heightMm`. A espessura e o relevo continuam no eixo Z.

## Formas

- Círculo com medidas iguais: disco de diâmetro igual à medida, como hoje.
- Círculo com medidas diferentes: oval com esses dois diâmetros.
- Quadrado com medidas iguais: quadrado de lado igual à medida, lados paralelos aos eixos, como hoje.
- Quadrado com medidas diferentes: retângulo.
- Triângulo, pentágono, hexágono, heptágono e octágono: o mesmo contorno de hoje, esticado para a caixa das duas medidas.

## Anel

A faixa fica entre dois contornos internos à borda. Cada um recua, em milímetros, a mesma quantia na esquerda, direita, cima e baixo. O anel não atravessa a borda externa.

## Arquivo

O STL e o 3MF usam essa caixa. No 3MF a peça fica centrada numa mesa de 250 mm, sem coordenada negativa e sem passar de 250 mm em X ou Y. Uma face de 32 mm por 32 mm continua inteira na mesa.

## Texto

A quebra usa a largura útil. Linhas não se sobrepõem. Se o bloco cabe na área útil, ele pode crescer até tocá-la. Se não cabe, o excedente passa da borda.
