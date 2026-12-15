# Quickstart: Personalização das duas faces da ficha

Contratos: [dual-face-ui.md](contracts/dual-face-ui.md), [two-face-geometry.md](contracts/two-face-geometry.md). Estado: [data-model.md](data-model.md).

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

## Cenário 1 — Ficha de um lado só

1. Abrir a ferramenta e não alterar nada.
2. Esperado: face principal com `+10`, anel e relevo; "Espelhar faces" desligado; face oposta selecionável e sem texto.
3. A legenda de altura mostra 32 × 32 × 3,8 mm.
4. Baixar o STL. A face oposta está lisa.

## Cenário 2 — Conteúdos diferentes

1. Com o espelho desligado, deixar `+5` na face principal.
2. Escolher "Face oposta", modo ícone, estrela.
3. Girar a pré-visualização até ver os dois lados.
4. Esperado: `+5` de um lado, estrela do outro, cada um legível olhando aquela face por fora.
5. Baixar o STL. Os dois estão na peça.

## Cenário 3 — Anel e estilo

1. Face principal: anel ligado, estilo nivelado.
2. Face oposta: anel desligado, relevo 0,8 mm, com a estrela.
3. Esperado: anel só na principal; altura = espessura + 0,8 mm.
4. Colocar as duas faces em relevo, 0,6 mm e 1,2 mm. A altura soma as duas à espessura.
5. Baixar o 3MF. O corpo está na cor de base; anel e marcações das duas faces estão na cor de detalhe.

## Cenário 4 — Espelho

1. Personalizar a face oposta de um jeito diferente da principal.
2. Ligar "Espelhar faces".
3. Esperado: os botões de face somem; o outro lado passa a repetir a principal, legível por fora.
4. Trocar o texto da principal. Os dois lados acompanham. Com relevo, a altura soma o relevo duas vezes.
5. Desligar o espelho. As faces continuam iguais e os botões voltam.
6. Mudar só a face oposta. A principal fica como estava.

## Cenário 5 — Bloqueio e código

1. Face principal com texto válido. Face oposta em código, sem endereço.
2. Esperado: STL, 3MF, SVG e PNG desabilitados. O alerta diz "Face oposta" e o motivo.
3. Completar um código válido na face oposta, com contraste aceito e estilo que não seja baixo-relevo.
4. Esperado: SVG e PNG identificados como face oposta. A face principal não oferece arquivo plano.
5. Colocar outro código válido na principal. Cada face oferece o próprio SVG e o próprio PNG.
6. Aplicar um tamanho sugerido. O tamanho da peça muda e as duas verificações são refeitas.

## Cenário 6 — Baixo-relevo dos dois lados

1. Espessura 1,6 mm, as duas faces em baixo-relevo de 1,2 mm, com texto curto.
2. Esperado: o download acontece. A peça não tem furo de uma face à outra. A altura anunciada é 1,6 mm.

## Fora deste guia

Salvar o desenho, inverter qual face é a principal, ou acrescentar uma terceira cor.
