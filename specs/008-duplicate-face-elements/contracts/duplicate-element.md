# Contract: duplicar elemento

Funções em `src/domain/token-design.ts`. Não alteram o argumento recebido.

## `duplicateAvailability(design, elementId)`

A face em edição é `principal` quando `mirror` é verdadeiro, senão `activeFace`. O id é procurado nessa face.

Devolve:

- `sameFace.enabled`: a face em edição tem menos de seis elementos e o id existe.
- `sameFace.reason`: `null` quando habilitado. Quando a face tem seis: `Uma face aceita até seis elementos.`
- `otherFace.enabled`: espelho desligado, o id existe e a outra face tem menos de seis.
- `otherFace.reason`: `null` quando habilitado. Com espelho: `A face oposta repete a face principal.` Com a outra face em seis: `A face oposta aceita até seis elementos.` se o destino é a oposta, ou `A face principal aceita até seis elementos.` se o destino é a principal.

Id ausente: os dois comandos ficam desabilitados e as frases acima não se aplicam. `reason` fica `null`.

## `duplicateFaceElement(design, elementId, target)`

`target` é `same-face` ou `other-face`.

Quando o comando correspondente está desabilitado, devolve o mesmo `design`.

`same-face`:

1. Novo elemento logo depois do original.
2. `id` novo. `content` clonado. `contentPaddingMm`, `offsetXmm`, `offsetYmm`, `scaleX` e `scaleY` iguais.
3. `activeElementId` da face em edição é o id novo.
4. Anel, estilo e altura de detalhe iguais.
5. Com espelho, `opposite` recebe a mesma lista e os mesmos ids, e `activeFace` continua `principal`.
6. Sem espelho, a outra face permanece o mesmo objeto.

`other-face`:

1. Cópia no fim da outra face, selecionada.
2. `activeFace` passa a ser essa face.
3. A face de origem conserva elementos, seleção, anel, estilo e altura.
4. A face de destino conserva anel, estilo e altura.
5. Se `contentPaddingMm` for menor que o mínimo do anel de destino, sobe a esse mínimo. Se não for menor que o máximo, fica em `maximum - 0.05`. Se o intervalo não comportar valor, devolve o mesmo `design`.
