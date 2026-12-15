# Contract: pré-visualização e layout

A tela continua sendo um criador só. Este contrato substitui o encaixe visual da coluna e da pré-visualização. Os arquivos exportados não mudam.

## Texto na face

- O valor do campo Texto, depois da limpeza já existente, aparece no detalhe da peça.
- "+50" em círculo de 32 mm, relevo, anel ligado, é o caso de referência: os três caracteres ficam dentro da face e por dentro da faixa.
- Campo vazio: não há letras. O corpo continua.
- Relevo, nivelado e baixo-relevo mostram o mesmo texto.

## Anel

- Desligado: a faixa não é desenhada. Corpo e conteúdo permanecem. A pré-visualização não fica em branco.
- Ligado de novo: a faixa volta por cima do mesmo conteúdo.

## Janela

- Em 1280×800 o documento não rola.
- A coluna esquerda rola por conta própria até cores e download não precisarem aparecer nela para a pessoa achar a peça.
- A pré-visualização e a barra de download não se movem quando a coluna rola.
- Abaixo de 1024 px, a ordem é parâmetros e depois pré-visualização. Só a lista rola.

## Controles

- Botão, campo, seletor, interruptor e rótulo vêm do conjunto shadcn/ui, no tema escuro.
- A opção de formato, conteúdo e estilo que está ativa é distinguível das outras.
- Rótulos em português permanecem os atuais.

## Falha

- Uma geração inválida não substitui um modelo válido por cena vazia.
- A mensagem fica na coluna ou na barra de download, em português.
