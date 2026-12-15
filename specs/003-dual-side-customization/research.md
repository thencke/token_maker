# Research: Personalização das duas faces da ficha

Decisões para implementar `specs/003-dual-side-customization/spec.md` no criador local já existente. Nenhuma biblioteca nova.

## 1. Onde a feature mora

- **Decision**: Continuar no app Vite + React + TypeScript atual. Three.js mostra a peça e grava o STL. `manifold-3d` une e subtrai os sólidos. `qrcode` segue responsável pelo símbolo e pelos arquivos planos. Vitest cobre regra e malha. Playwright cobre a tela. shadcn/ui segue nos controles.
- **Rationale**: A spec acrescenta a segunda face à peça que já baixa STL e 3MF de duas cores. Trocar de motor ou de tela quebraria o fluxo que a spec manda preservar.
- **Alternatives considered**: Um segundo sólido exportado por face rejeitado porque o designer baixa uma ficha só. Uma terceira cor por face rejeitada pela spec.

## 2. Modelo de duas faces

- **Decision**: `TokenDesign` passa a ter `mirror`, `activeFace` (`principal` | `opposite`), `principal` e `opposite`. Cada face guarda `content`, `ring`, `featureStyle` e `detailHeightMm`. Formato, tamanho, espessura e as duas cores ficam na peça. A face principal inicial é a ficha de hoje: texto `+10`, anel ligado, relevo 0,8 mm, base Black `#000000`, detalhe Jade White `#FFFFFF`. A face oposta inicial tem texto vazio, anel desligado e o mesmo relevo 0,8 mm, que não aparece enquanto não houver marcação nem anel. `mirror` começa falso e `activeFace` começa em `principal`.
- **Rationale**: A spec separa escolhas da peça e escolhas da face, e pede a ficha de um lado só como estado inicial. Texto vazio já é um conteúdo válido; não faz falta um quinto tipo.
- **Alternatives considered**: Manter os campos soltos e duplicar nomes (`contentBack`, `ringBack`) rejeitado porque anel, estilo e conteúdo teriam de andar juntos em toda validação. Um conteúdo `blank` rejeitado porque texto vazio já cobre a face lisa e o painel de texto continua utilizável.

## 3. Modo espelho

- **Decision**: Com `mirror` verdadeiro, a face usada na geometria, na verificação e na pré-visualização da face oposta é uma cópia da principal. Ligar o espelho grava essa cópia em `opposite` e força `activeFace` para `principal`. Enquanto o espelho está ligado, cada edição da face principal também regrava `opposite`. Desligar o espelho conserva essa cópia e volta a mostrar os controles da face oposta. O seletor de face fica oculto com o espelho ligado.
- **Rationale**: A spec pede que o espelho esconda os ajustes finos e reaplique toda mudança. Gravar a cópia no estado evita que a face oposta fique diferente da principal se um caminho esquecer de consultar o flag.
- **Alternatives considered**: Calcular a face oposta só na hora de desenhar, sem gravá-la, rejeitado porque desligar o espelho precisa conservar a cópia. Pedir confirmação ao ligar o espelho rejeitado porque a spec troca a face oposta na hora.

## 4. Leitura da face oposta

- **Decision**: Os contornos da face oposta são espelhados em X (`x = -x`) em torno do centro da peça, e só depois extrudados. A face principal não é espelhada. Com a câmera no lado de fora da face de baixo, olhando no sentido +Z e com +Y para cima, o texto e o código aparecem da esquerda para a direita. Esse é o giro em torno do eixo vertical, o mesmo de virar uma moeda para ver o outro lado.
- **Rationale**: A spec exige leitura por fora. A face de cima já está correta olhando de +Z para a origem. Do lado de baixo, o eixo X da peça aparece invertido para quem olha; negar X desfaz essa inversão. O QR, visto por fora, fica na orientação que a câmera lê.
- **Alternatives considered**: Copiar os contornos sem espelhar rejeitado porque o texto e o QR sairiam invertidos ao virar a ficha. Espelhar em Y rejeitado porque deixaria o desenho de cabeça para baixo nesse mesmo giro.

## 5. Altura e mesa de impressão

- **Decision**: A base continua extrudada da espessura pedida. O relevo da face principal sobe a partir do topo, como hoje. O relevo da face oposta desce a partir de Z = 0. No fim, base, detalhe e união sobem juntos pela altura de relevo da face oposta, de modo que o menor Z volte a 0. A altura anunciada é `thicknessMm` mais a altura de detalhe de cada face cujo estilo é `raised`, arredondada a 0,1 mm. Anel e conteúdo da mesma face em relevo entram uma vez só. Na ficha inicial a altura continua 3,8 mm. Com as duas faces em relevo de 0,8 mm e base de 3 mm, a altura é 4,6 mm.
- **Rationale**: O 3MF atual precisa da face de baixo em Z = 0 para assentar na mesa. A spec soma os dois relevos na altura que o designer lê. Pré-visualização e arquivo usam as mesmas malhas, então o número e o sólido coincidem.
- **Alternatives considered**: Deixar a face oposta em Z negativo rejeitado porque a peça flutuaria ou enterraria na mesa. Limitar a altura total rejeitado porque a spec não cria um teto novo além da espessura da base.

## 6. Bolso interno e parede de 0,4 mm

- **Decision**: Nivelado e baixo-relevo continuam cortando um bolso para dentro da base. A parede mínima de base entre os bolsos, ou entre um bolso e a face oposta lisa, é 0,4 mm, a largura do bico que já justifica o módulo mínimo de 1,26 mm. Orçamento interno = `thicknessMm - 0,4`. Uma face interna usa `min(altura pedida, orçamento)`. Duas faces internas dividem o orçamento ao meio e cada uma usa `min(altura pedida, orçamento / 2)`. Relevo não consome orçamento. Na espessura mínima de 1,6 mm, uma face só ainda pode usar o bolso de 1,2 mm, igual a hoje. As duas faces a 1,2 mm ficam com 0,6 mm cada e a exportação segue liberada. O inserto do baixo-relevo continua `max(0,3, altura × 0,55)` quando o bolso não foi reduzido; se o bolso foi reduzido, o inserto passa a ser `min(bolso × 0,55, max(0,3, altura × 0,55))`, para sobrar rebaixo. O nivelado preenche o bolso resultante e permanece rente à face. O controle continua oferecendo 0,6, 0,8 e 1,2 mm. A pré-visualização mostra o bolso que cabe.
- **Rationale**: Dois bolsos de 1,2 mm não cabem em 1,6 mm. A spec manda baixar a peça nesse extremo e manda que ela continue um sólido sem furo. Reduzir o bolso cumpre os dois. A face única não muda, então a ficha de hoje permanece igual.
- **Alternatives considered**: Bloquear a exportação quando os bolsos se cruzam rejeitado pelo cenário que exige o download na espessura mínima com baixo-relevo dos dois lados. Deixar o furo e tapá-lo com a cor de detalhe rejeitado porque base e detalhe não podem se sobrepor no 3MF. Parede de 0,2 mm rejeitada por ser mais fina que o bico que o criador já assume.

## 7. Verificação por face

- **Decision**: `evaluateQr` passa a receber a peça e uma face. O módulo usa o afastamento e a margem dessa face; o estilo bloqueante é o dessa face; as cores e o tamanho são os da peça. Emoji e SVG inválidos também são da face. A peça só exporta quando as duas faces são válidas e a malha está pronta. A mensagem visível prefixa `Face principal:` ou `Face oposta:` ao motivo já produzido hoje. Se as duas falham, as duas linhas aparecem. Texto vazio não bloqueia. Aplicar o tamanho sugerido de uma face altera `sizeMm` da peça e as duas verificações rodam de novo. Cada face oferece o próprio tamanho sugerido, só quando ele é no máximo 80 mm.
- **Rationale**: A spec mede o módulo pela área útil da face que leva o código e impede qualquer download se uma face falha. O prefixo identifica a face sem reescrever as frases de verificação já cobertas por teste.
- **Alternatives considered**: Traduzir todas as frases de bloqueio neste trabalho rejeitado porque a spec pede o nome da face e o motivo, não um novo texto. Fundir os dois tamanhos sugeridos num só botão rejeitado porque cada face mostra a própria sugestão e a outra é reverificada depois.

## 8. Arquivos planos do código

- **Decision**: Cada face cujo conteúdo é código oferece SVG e PNG, habilitados só quando a peça inteira pode ser exportada. O nome do arquivo inclui a face: `token-principal-...` ou `token-opposite-...`. Com o espelho ligado e código na principal, as duas faces oferecem o par, com o mesmo símbolo e nomes diferentes.
- **Rationale**: A spec pede uma referência por face que contém código, identificada pela face, e bloqueia todas quando qualquer face falha.
- **Alternatives considered**: Um único par de botões no modo espelho rejeitado porque as duas faces contêm código e a spec identifica o arquivo pela face. Liberar o PNG de uma face válida enquanto a outra está bloqueada rejeitado pelo bloqueio da peça inteira.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece no contexto técnico. A constituição do repositório continua um modelo não ratificado e não adiciona restrição.
