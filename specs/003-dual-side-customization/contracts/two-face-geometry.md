# Contract: sólido das duas faces

Uma peça, dois materiais. A base é a cor de base. Marcações e anéis das duas faces são a cor de detalhe. Base e detalhe não compartilham volume. O STL é a união. O 3MF continua o projeto de dois extrusores já aceito em `specs/001-local-token-maker/contracts/exports.md`.

## Posição

- A face principal fica no lado de cima. Os contornos dela não são espelhados.
- A face oposta fica no lado de baixo. Os contornos dela são espelhados em X antes da extrusão.
- Depois das booleanas, as malhas sobem até o menor Z ser 0.
- A extensão em Z da união é a altura anunciada.

## Estilo por face

- **Relevo.** O detalhe sai para fora da face pela altura escolhida. Não corta a base.
- **Nivelado.** O detalhe preenche o bolso calculado em `data-model.md` e fica rente à face.
- **Baixo-relevo.** A base perde o bolso e o inserto fica no fundo dele, com a profundidade descrita no modelo. Código neste estilo bloqueia a peça.
- Face sem anel e sem contorno de conteúdo não gera detalhe nesse lado.

## Extremos

- Espessura 1,6 mm, face principal como hoje e face oposta lisa: o bolso da principal permanece o de hoje, até 1,2 mm.
- Espessura 1,6 mm e as duas faces internas a 1,2 mm: cada bolso fica em 0,6 mm, a exportação acontece, e existe parede de base entre as faces.
- Relevo dos dois lados: a altura anunciada soma as duas alturas e o menor Z do arquivo é 0.

## Verificação do código

O módulo de cada face usa o tamanho da peça e o afastamento daquela face. O contraste usa as duas cores da peça. A face oposta não altera o módulo da principal.
