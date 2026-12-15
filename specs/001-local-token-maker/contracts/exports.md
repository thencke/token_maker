# Contract: arquivos exportados

Todos os arquivos saem por download no navegador. Nenhum é enviado a um serviço. A exportação não começa quando `QrPreflight.canExport` é falso, quando o emoji é inválido, quando o SVG é inválido ou quando a geometria ainda não está pronta.

## STL

- Binário, unidade milímetro.
- Um sólido: união da base e do detalhe.
- Face de baixo no plano Z = 0.
- Caixa limitada igual ao tamanho escolhido em X e Y, e à altura anunciada na pré-visualização em Z.
- Volume fechado, sem o detalhe flutuando separado dentro do mesmo arquivo.

## 3MF

ZIP com pelo menos:

| Caminho | Conteúdo |
| --- | --- |
| `3D/3dmodel.model` | Dois objetos, base e detalhe, sem volume em comum. Coordenadas com 5 casas decimais. Z = 0 na face de baixo. A peça fica na área de impressão, não encostada só na origem a ponto de cair fora da mesa. |
| `Metadata/model_settings.config` | Base em `extruder` 1, detalhe em `extruder` 2 |
| `Metadata/project_settings.config` | JSON. `filament_colour` com dois hex idênticos às cores escolhidas, nessa ordem. `filament_type` PLA nos dois slots |

O pacote se identifica como projeto do Bambu Studio. Abrir no Bambu Studio mostra os dois filamentos já atribuídos, sem pintura manual. O molde de configuração é um projeto em branco nosso, não o arquivo do site de referência.

O 3MF de baixo-relevo ainda tem dois materiais: o bolso é o detalhe, o restante é a base. QR em baixo-relevo não chega a ser exportado.

## SVG e PNG do QR

Só no modo QR com exportação liberada.

- SVG: código e fundo nas cores de detalhe e base, margem igual à escolhida (2 ou 4 módulos).
- PNG: a mesma figura.
- Nenhum dos dois inclui a geometria da ficha. São a referência plana do código.

## Nomes

O nome do arquivo indica o formato da exportação, o tipo de conteúdo e um rótulo curto do que está na peça (texto, ícone, emoji, nome do SVG ou rótulo do QR). Caracteres fora de letras e números viram separadores.

## Falha

Se a malha não puder ser montada, a interface mostra que a exportação falhou e pede para tentar de novo ou simplificar o desenho. Não há arquivo com esse nome marcado como pronto.
