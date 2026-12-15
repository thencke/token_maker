# Quickstart: Criador local de componentes de jogo

Guia de validação. A implementação ainda não existe; os comandos abaixo são os que o projeto deve passar a oferecer.

Contratos: [maker-ui.md](contracts/maker-ui.md), [exports.md](contracts/exports.md). Estado: [data-model.md](data-model.md).

## Pré-requisitos

- Node.js atual com npm
- Navegador com WebGL
- Bambu Studio, só para o cenário do 3MF

## Subir a aplicação

Na raiz do repositório, depois da implementação:

```bash
npm install
npm run dev
```

Abrir o endereço local que o Vite mostrar. A primeira tela é o criador, com quadrado de 32 mm, texto `+10`, anel ligado, relevo de 0,8 mm, base Dark Gray e detalhe Gold. A leitura de dimensões mostra 32 × 32 × 3,8 mm.

```bash
npm test
npm run test:e2e
```

`npm test` cobre validação, pré-voo do QR e malha. `npm run test:e2e` cobre a tela no navegador.

## Cenário 1 — STL de uma ficha com texto

1. Trocar o formato para hexágono, o texto para `+5` e o tamanho para 25 mm.
2. Girar a pré-visualização e aproximar com a rolagem. As medidas mudam para 25 × 25 × 3,8 mm.
3. Baixar o STL.
4. Esperado: um arquivo baixa na hora, sem rede. A caixa é 25 × 25 × 3,8 mm. Há um sólido só.

## Cenário 2 — Anel, estilo e cores

1. Desligar o anel e confirmar que a faixa some e o texto permanece.
2. Ligar de novo, mudar largura, recuo e afastamento. Anel e texto não cruzam a borda.
3. Comparar relevo, nivelado e baixo-relevo. Só o relevo aumenta a altura anunciada.
4. Trocar base e detalhe no catálogo. A cena usa as duas amostras.

## Cenário 3 — Ícone, emoji e SVG

1. Escolher cada um dos seis ícones e baixar um STL de um deles.
2. Informar um emoji único. A peça troca para esse símbolo. Dois emoji, ou um vazio inválido, fecham a exportação e explicam o erro.
3. Enviar um SVG preenchido pequeno. A exportação abre. Enviar um SVG com texto não convertido ou com mais de 64 formas. A exportação fecha e a mensagem diz o que corrigir.

## Cenário 4 — QR

1. Link vazio ou inválido: exportação fechada.
2. Link `example.com`: tratado como `https://example.com`. Com relevo, cores de bom contraste e margem padrão, a verificação libera STL, 3MF, SVG e PNG.
3. Wi-Fi sem senha em rede WPA bloqueia. Rede aberta não pede senha. A tela deixa claro que a senha não sai do navegador.
4. Contato sem nome, ou só com empresa, bloqueia. Nome mais telefone libera.
5. Reduzir o tamanho até o módulo ficar abaixo de 1,26 mm. A verificação bloqueia e, se o mínimo couber em 80 mm, o botão aplica esse tamanho.
6. Cores claras no detalhe e escuras na base bloqueiam, mesmo com contraste alto.
7. Baixo-relevo no QR bloqueia.
8. Margem compacta avisa e ainda permite baixar. O SVG usa 2 módulos de margem.

## Cenário 5 — 3MF no Bambu Studio

1. Base Black, detalhe Gold, texto em relevo, verificação não se aplica.
2. Baixar o 3MF.
3. Abrir no Bambu Studio.
4. Esperado: a base está no filamento 1 (`#000000`) e o detalhe no filamento 2 (`#E4BD68`). Não é preciso pintar. A peça está na mesa, com a face de baixo em Z = 0. Fatiar uma vez com o perfil PLA de bico 0,4 mm não pode falhar por configuração ausente.

## Cenário 6 — Sessão e falha

1. Recarregar a página. O desenho volta ao inicial.
2. Um desenho válido sempre produz arquivo. Se a geometria falhar de propósito em teste, a tela pede para tentar de novo ou simplificar e não oferece um arquivo pela metade.

## Fora deste guia

Recursos que ainda não foram especificados, páginas de marketing e qualquer comparação que dependa de copiar o pacote do site de referência.
