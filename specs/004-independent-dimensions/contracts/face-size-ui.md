# Contract: medidas da face

A tela atual ganha dois campos no lugar do diâmetro único. Espessura permanece ao lado.

## Campos

1. **Largura.** Número inteiro, 18 a 250, inicial 32. Rótulo "Largura". O auxílio diz que o máximo é a mesa de 250 mm.
2. **Altura.** Número inteiro, 18 a 250, inicial 32. Rótulo "Altura". É a altura da face, não a espessura.
3. **Espessura.** Inalterada, 1,6 a 8 mm.

Valor vazio ou fora da faixa não substitui o último valor daquele campo.

## Pré-visualização

A legenda é `largura × altura × altura total` em milímetros. A altura total continua a espessura mais os relevos. Arrastar gira e a rolagem aproxima.

## Código

Se a largura útil ou a altura útil deixam o módulo abaixo de 1,26 mm, o alerta explica o bloqueio. Cada eixo curto oferece o próprio botão para aplicar a medida sugerida, só até 250 mm.

## O que não muda

Lista de contornos, cores, anel, estilo, duas faces e espelho. Não há botão extra de retângulo nem de oval.
