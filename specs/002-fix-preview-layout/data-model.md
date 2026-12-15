# Data model: Corrigir pré-visualização e layout

Não há entidade nova de negócio. O desenho da peça continua o de `specs/001-local-token-maker/data-model.md`. Esta correção acrescenta estado de apresentação.

## VisibleToken

O que a pré-visualização mostra.

| Campo | Regras |
| --- | --- |
| body | Corpo da peça. Obrigatório quando a geração do corpo sucede |
| detail | Anel e conteúdo. Vazio quando o anel está desligado e não há conteúdo |
| label | Texto da face, até 8 caracteres do conjunto já aceito. Vazio quando o campo está vazio |

O texto não vazio precisa existir no detalhe, dentro da face, com ou sem anel.

## PreviewState

| Estado | O que a pessoa vê |
| --- | --- |
| ready | Corpo visível. Detalhe visível se houver anel ou conteúdo |
| updating | O último modelo válido permanece no lugar enquanto o próximo é gerado |
| failed | Se já houve um modelo válido, ele permanece e a mensagem explica a falha. Se nunca houve, a área mostra a mensagem e não um vazio sem texto |

Desligar o anel não é falha e não leva a `failed`.

## Layout

| Região | Rolagem |
| --- | --- |
| Página | Nenhuma em janela de 1280×800 |
| Coluna de parâmetros | Vertical, quando o conteúdo passa da altura |
| Pré-visualização | Nenhuma. A cena preenche a área fixa |
| Barra de download | Fixa, junto da pré-visualização |

Abaixo de 1024 px de largura, a coluna de parâmetros fica acima da pré-visualização. A rolagem continua só nessa lista.
