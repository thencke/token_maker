# Quickstart: Posicionamento personalizado dos elementos da ficha

Contratos: [placement-ui.md](contracts/placement-ui.md), [placed-geometry.md](contracts/placed-geometry.md). Estado: [data-model.md](data-model.md).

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

## Cenário 1 — Centro preservado

1. Abrir a ferramenta e não abrir "Reposicionar".
2. Esperado: o "+10" continua no centro da face principal. A face oposta continua lisa.
3. Baixar o STL. A marcação central coincide com a ficha de um elemento só.

## Cenário 2 — Arrastar e confirmar

1. Acionar "Reposicionar".
2. Arrastar o "+10" para junto da borda superior e soltar.
3. Esperado: a pré-visualização tridimensional ainda mostra o texto no centro.
4. Confirmar.
5. Esperado: a pré-visualização e o STL mostram o texto fora do centro e inteiro dentro do contorno.

## Cenário 3 — Cancelar

1. Abrir "Reposicionar", arrastar o texto e cancelar.
2. Esperado: o texto permanece no último lugar confirmado.

## Cenário 4 — Faces independentes e espelho

1. Com o espelho desligado, colocar um texto na face principal e um ícone na face oposta.
2. Na janela, levar o texto para cima e o ícone para baixo. Confirmar.
3. Esperado: girar a peça mostra cada marca no seu lado.
4. Ligar "Espelhar faces", abrir a janela e mover a marca. Confirmar.
5. Esperado: os dois lados mostram o mesmo lugar, com o texto legível por fora. A janela não oferece a face oposta.

## Cenário 5 — Dois desenhos

1. Na face principal, adicionar um segundo elemento e torná-lo um desenho, ou um ícone se não houver arquivo.
2. Esperado: os dois nascem no centro, o novo por cima.
3. Aumentar o afastamento de cada um até caberem separados. Arrastar um para cima e outro para baixo. Confirmar.
4. Esperado: o modelo mostra as duas marcas separadas, na mesma altura de detalhe.
5. Tentar um sétimo elemento.
6. Esperado: a lista permanece com seis e a coluna explica o limite.

## Cenário 6 — Código

1. Dois códigos válidos na mesma face, pequenos o bastante para ficarem inteiros.
2. Mover um deles. Confirmar.
3. Esperado: o módulo de cada código não muda por causa do lugar. Há um SVG e um PNG para cada um, com a face e o número do elemento no nome. Um código inválido bloqueia o download e a mensagem cita a face e o número do elemento.
