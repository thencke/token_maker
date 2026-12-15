# Quickstart: Corrigir pré-visualização e layout

Contrato: [preview-layout.md](contracts/preview-layout.md). Estado: [data-model.md](data-model.md).

## Pré-requisitos

```bash
npm install
npm test
npm run test:e2e
```

Subir a tela:

```bash
npm run dev
```

## Cenário 1 — Texto +50

1. Formato círculo, tamanho 32 mm, anel ligado, texto `+50`.
2. Esperado: a face mostra `+50`, não só a faixa.
3. Trocar para `A1`. O texto anterior some.
4. Apagar o campo. A face fica sem letras e o disco continua.

O teste de geometria deve falhar se o detalhe com texto tiver a mesma área projetada de uma peça sem texto.

## Cenário 2 — Anel desligado

1. Com `+50` visível, desmarcar Incluir anel.
2. Esperado: a faixa some, o disco e o texto ficam.
3. Girar e aproximar. A peça não desaparece.
4. Marcar o anel de novo. A faixa volta e o texto continua.

## Cenário 3 — Janela

1. Abrir em 1280×800.
2. Esperado: a página não rola.
3. Rolar a coluna da esquerda até as cores. A peça e o botão de download ficam no lugar.
4. Estreitar abaixo de 1024 px. Os parâmetros ficam acima da peça e só essa lista rola.

## Cenário 4 — Controles

1. Percorrer formato, texto, medidas, anel, estilo e cores.
2. Esperado: campos, botões, seletores e o interruptor são componentes shadcn, no tema escuro, com a opção ativa óbvia e os rótulos legíveis.

## Fora deste guia

Mudar formatos, catálogo de cores ou o conteúdo do STL e do 3MF.
