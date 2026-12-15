# Research: Criador local de componentes de jogo

Decisões para implementar `specs/001-local-token-maker/spec.md` sem copiar o código do site de referência. Fatos de biblioteca conferidos em 15 de dezembro de 2026.

## 1. Aplicação local no navegador

- **Decision**: Aplicação de página única em TypeScript, com Vite e React, sem servidor e sem persistência. O desenho vive só na memória da aba.
- **Rationale**: A spec exige uso no computador do designer, sem conta e sem envio de desenho ou credenciais. Uma página local reproduz o fluxo do criador de referência e permite pré-visualização WebGL.
- **Alternatives considered**: Aplicativo de desktop empacotado rejeitado porque a spec assume o navegador do próprio computador e não pede instalador. Servidor de geometria rejeitado porque QR, senha de rede e arquivos não podem sair da máquina.

## 2. Pré-visualização e STL

- **Decision**: Three.js para a cena, com `OrbitControls` (arrastar gira, rolagem aproxima). STL binário por `STLExporter.parse(mesh, { binary: true })`, importado de `three/addons/exporters/STLExporter.js`. O download usa um `Blob` e um link temporário.
- **Rationale**: É o mesmo tipo de pré-visualização da ferramenta de referência, e o exportador oficial gera o arquivo que o fatiador já abre. Binário fica menor que ASCII para uma peça com texto ou QR.
- **Alternatives considered**: Um visualizador 2D rejeitado porque a spec pede pré-visualização tridimensional. Um exportador STL próprio rejeitado porque o addon cobre malha de Three.js sem código extra.

## 3. Perfis 2D

- **Decision**:
  - Texto sans suave: `FontLoader` e `TextGeometry` (`three/addons/geometries/TextGeometry.js`), com uma fonte OFL convertida para typeface JSON no build. A geometria do texto é a fonte dos contornos, não um desenho só da pré-visualização.
  - Matriz de pontos: círculos gerados por uma grade própria, sem fonte de terceiros.
  - Ícones: SVG embutido no catálogo, lido com `SVGLoader.parse`. Cada `ShapePath` vira formas por `path.toShapes()`. `SVGLoader.createShapes()` está obsoleto desde o Three.js 185.
  - Desenho enviado: o mesmo `SVGLoader.parse`, depois de uma limpeza que só mantém formas preenchidas dentro dos limites da spec.
  - Emoji: um grafema desenhado em canvas com a fonte Noto Emoji (OFL, com atribuição). Pixels opacos viram retângulos e esses retângulos são extrudados. O arquivo da fonte entra no projeto; o pacote publicado do site de referência não.
  - QR tridimensional: `QRCode.create` de `qrcode` (soldair/node-qrcode), correção de erro M. Os módulos escuros viram retângulos. O renderizador SVG dessa biblioteca desenha o escuro como traço, o que não serve para extrusão.
- **Rationale**: Cada tipo de conteúdo da spec precisa de um contorno fechado em milímetros. As APIs acima são as atuais do Three.js e do `qrcode` para obter esses contornos no navegador.
- **Alternatives considered**: Copiar os caminhos de fonte embutidos no site de referência rejeitado pela spec (implementação própria). Traçar emoji com Potrace rejeitado para esta versão: a grade de retângulos já imprime e é mais simples de testar.

## 4. Sólidos e booleanos

- **Decision**: Dois sólidos, base e detalhe, operados com `manifold-3d` (WASM, Apache-2.0). União com `add`, diferença com `subtract`. Cada objeto `Manifold` é liberado com `delete()`, porque a memória WASM não segue o coletor de lixo do JavaScript. A versão atual no npm em dezembro de 2026 é 4.0.0; na implementação, a inicialização do módulo segue o guia do pacote instalado (o guia público ainda descreve `Module()`, `setup()` e então `Manifold`).
- **Rationale**: O núcleo do Three.js não faz união nem subtração. O STL precisa ser um volume fechado só. O 3MF precisa de base e detalhe separados e sem sobreposição, para o fatiador não pintar à mão. Manifold devolve malha manifold.
- **How applied**:
  - Relevo: a base vai até a espessura pedida; o detalhe começa na face superior e sobe a altura escolhida (0,6, 0,8 ou 1,2 mm).
  - Nivelado: o detalhe ocupa a faixa superior da altura escolhida, rente à face; essa região é subtraída da base.
  - Baixo-relevo: a base perde um bolso da altura escolhida; o detalhe preenche o bolso.
  - Anel e conteúdo usam a cor de detalhe e o mesmo estilo. A face restante é a cor de base.
  - STL: união dos dois sólidos. 3MF: os dois sólidos separados, já sem volume em comum.
- **Alternatives considered**: `three-bvh-csg` rejeitado porque não garante malha manifold. Entregar duas malhas sobrepostas num STL só rejeitado porque a spec pede um volume fechado de peça única. `paint_color` do Bambu rejeitado porque base e detalhe já são peças distintas; a pintura por triângulo é um formato de subdivisão desnecessário aqui.

## 5. 3MF de duas cores para o Bambu Studio

- **Decision**: O 3MF é um ZIP de projeto do Bambu Studio, não um 3MF genérico só com cor de material. Três elos obrigatórios:
  1. Dois objetos fechados em `3D/3dmodel.model` (base e detalhe), coordenadas com 5 casas decimais, face de baixo em Z = 0, peça posicionada na área útil da mesa e não só na origem.
  2. `Metadata/model_settings.config` com `extruder` 1 na base e `extruder` 2 no detalhe.
  3. `Metadata/project_settings.config` em JSON, com `filament_colour` de dois hex exatamente iguais às cores escolhidas e `filament_type` PLA nos dois.
- O metadado de aplicação do pacote precisa identificar Bambu Studio (`BambuStudio-`). Sem isso, relatos públicos de dezembro de 2026 mostram o Studio lendo o arquivo e descartando `project_settings.config`.
- O modelo de projeto é um arquivo nosso. Na implementação ele nasce de um projeto em branco exportado pelo Bambu Studio (dois filamentos PLA), e a ferramenta só troca as cores e as malhas. Não se copia o perfil embutido no site de referência.
- **Rationale**: A cor por objeto do 3MF padrão não é o que o Bambu Studio usa. A cor fica em `filament_colour`, indexada pelo extruder (extruder 1 usa o índice 0). Hex inexato cai no filamento que já estiver no slot. Perfil incompleto abre e só falha na hora de fatiar.
- **Alternatives considered**: 3MF com `<basematerials>` apenas rejeitado: outros visualizadores até mostram cor, o Studio não atribui os dois filamentos. Um perfil mínimo escrito à mão rejeitado como primeira opção porque as chaves obrigatórias mudam e o erro aparece tarde; o projeto em branco exportado pelo Studio é a fonte do molde.

## 6. Verificação do QR e arquivos planos

- **Decision**: A verificação roda no navegador antes de liberar STL, 3MF, SVG e PNG.
  - Correção M, carga máxima 512 caracteres.
  - Link: só `http` e `https`; sem esquema, prefixar `https://`.
  - Wi-Fi: formato `WIFI:T:...;S:...;P:...;H:...;;`, com senha obrigatória fora de rede aberta.
  - Contato: vCard 3.0 com nome e ao menos telefone, e-mail ou site.
  - Módulo mínimo 1,26 mm. Contraste `(Lmax+0,05)/(Lmin+0,05)` mínimo 4,5, e a luminância do detalhe menor que a da base.
  - Baixo-relevo bloqueia. Margem de 2 módulos avisa e não bloqueia. Margem padrão: 4 módulos.
  - Se o tamanho mínimo calculado for no máximo 80 mm, a interface oferece aplicá-lo.
  - SVG plano: `QRCode.toString`. PNG: canvas / data URL da mesma biblioteca, nas cores escolhidas. A margem do arquivo plano é a margem escolhida na peça.
- **Rationale**: São as regras observáveis da spec, e `qrcode` já expõe `create`, `toString` (SVG no build de navegador) e data URL PNG.
- **Alternatives considered**: Outra biblioteca de QR rejeitada para não ter dois geradores, um para a peça e outro para o plano.

## 7. Catálogo de cores

- **Decision**: Lista estática de 30 cores com nome e hex, os valores públicos do PLA Basic que a ferramenta de referência oferece. Padrão: base `#545454` (Dark Gray), detalhe `#E4BD68` (Gold). A lista fechada está em `data-model.md`.
- **Rationale**: A spec pede esse catálogo para o designer reconhecer as cores que já usa. Hex exato também é o que o Studio compara.
- **Alternatives considered**: Seletor livre de cor rejeitado porque o aceite é o catálogo de 30 e o hex precisa bater com o filamento.

## 8. Testes

- **Decision**: Vitest para validação, pré-voo do QR, limites numéricos e invariantes da malha (uma peça, dimensões, dois objetos no 3MF, hex das cores). Playwright para o fluxo da tela: editar, girar não é obrigatório no automático, baixar fica coberto por teste de geometria; o quickstart manual abre o 3MF no Studio.
- **Rationale**: A maior parte da spec é regra e malha, não só pixel. O aceite do fatiador precisa de um passo humano com o Studio instalado.
- **Alternatives considered**: Só teste de ponta a ponta no navegador rejeitado porque união, contraste e ZIP do 3MF ficam mais estáveis em teste de unidade.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece no contexto técnico. A constituição do repositório continua um modelo não ratificado e não adiciona restrição.
