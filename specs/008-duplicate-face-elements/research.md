# Research: Duplicar elementos da ficha

## Menu de contexto

**Decision**: Usar `ContextMenu` de `@base-ui/react` 1.9, com um invólucro em `src/components/ui/context-menu.tsx` no mesmo estilo visual do select já existente.

**Rationale**: O pacote já está instalado e o `ContextMenu.Trigger` abre no clique direito e no toque longo. O item aceita `disabled` e fecha ao escolher. Não entra biblioteca nova. O gatilho envolve o botão numerado que já existe. O botão de adicionar fica fora do menu.

**Alternatives considered**: Menu suspenso no clique esquerdo, que disputaria a seleção do elemento. Menu feito à mão com `onContextMenu`, que recriaria foco, Escape e toque longo já entregues pelo Base UI.

## Onde vive a cópia

**Decision**: `duplicateFaceElement(design, elementId, target)` em `src/domain/token-design.ts`. `target` é `same-face` ou `other-face`. A disponibilidade, com a frase de recusa, fica em `duplicateAvailability`.

**Rationale**: Espelho, face ativa e teto de seis já são regras do desenho. A tela não deve remontar a lista. O teste de domínio cobre as três histórias sem o navegador.

**Alternatives considered**: Copiar só dentro de `ElementList`. A história do espelho e a troca de face ficariam sem teste, e o componente passaria a conhecer as duas faces.

## O que a cópia carrega

**Decision**: Novo `id` com `crypto.randomUUID()`. `content` por `structuredClone`. Copiar `contentPaddingMm`, `offsetXmm`, `offsetYmm`, `scaleX` e `scaleY`. Não alterar `ring`, `featureStyle` nem `detailHeightMm`.

**Rationale**: `content` inclui fonte remota e carga de código aninhadas. Um espalhamento raso ligaria as duas marcas. Anel e estilo são da face, como a spec pede.

**Alternatives considered**: Deslocar a cópia para não sobrepor. A spec manda o mesmo lugar e deixa a separação no reposicionamento que já existe.

## Ordem e seleção

**Decision**: Na mesma face, inserir no índice seguinte ao original e selecionar a cópia. Na outra face, acrescentar no fim, selecionar a cópia e pôr `activeFace` na face de destino. Com espelho, `same-face` grava a lista nova nas duas faces e mantém `activeFace` em `principal`. `other-face` com espelho devolve o desenho intacto.

**Rationale**: A cópia mais nova fica por cima na vista de cima, que já desenha a lista em ordem. Selecionar a cópia permite afastá-la em seguida. Trocar a face em edição mostra o resultado do segundo comando.

**Alternatives considered**: Sempre acrescentar no fim da mesma face. O número da cópia deixaria de ficar ao lado do original quando houvesse elementos depois dele.

## Recusas

**Decision**: Com seis elementos no destino, o comando fica indisponível. Frase da mesma face: `Uma face aceita até seis elementos.` Frase da outra face cheia: `A face oposta aceita até seis elementos.` ou `A face principal aceita até seis elementos.`, conforme o destino. Com espelho: `A face oposta repete a face principal.` A função de domínio devolve o mesmo desenho quando o comando está recusado. Fechar o menu sem escolher não chama a função.

**Rationale**: A spec pede o comando visível e indisponível, com explicação, e nenhuma lista alterada. A frase da mesma face já está no botão de adicionar.

**Alternatives considered**: Esconder o comando. A spec pede que ele apareça indisponível.

## Afastamento na outra face

**Decision**: Se `contentPaddingMm` da cópia for menor que o mínimo do anel da face de destino, subir ao mínimo. Se não couber abaixo do máximo, usar `maximum - 0.05`, como `addElement`. Se mesmo assim o valor for inválido, não criar a cópia.

**Rationale**: `commitDesign` recusa a peça inteira quando um afastamento fica abaixo do mínimo do anel. Sem esse ajuste, duplicar para uma face com anel mais exigente pareceria não ter feito nada.

**Alternatives considered**: Recusar a duplicação. O designer perderia a cópia por um limite que a ferramenta já sabe corrigir ao adicionar um elemento.

## Lugar e escala

**Decision**: Não encaixar na função de domínio. `fitDesign`, já chamado a cada mudança em `MakerScreen`, continua reduzindo escala e trazendo o deslocamento para dentro do contorno, inclusive devolvendo ao centro quando só o centro cabe.

**Rationale**: As duas faces compartilham o contorno da peça. O encaixe assíncrono já existe e conhece o desenho real do conteúdo. Repeti-lo na duplicação duplicaria a geometria.

**Alternatives considered**: Chamar `fitScaledPlacement` dentro do domínio. O domínio passaria a depender de contornos assíncronos para um caso que o fluxo atual já resolve.
