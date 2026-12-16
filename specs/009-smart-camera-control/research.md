# Research: Controle inteligente da câmera

## Por que a câmera reseta hoje

**Decision**: Tratar o remount do `useEffect` em `TokenPreview` (deps `base`, `detail`, cores) como a causa do reset. Separar ciclo de vida da cena/câmera/controles do ciclo de atualização das malhas.

**Rationale**: Cada mudança de espessura, conteúdo ou cor troca `base`/`detail` e recria `PerspectiveCamera` + `OrbitControls`, reaplicando `camera.position.set(0, 0, targetZ + …)`. O ângulo do designer some. A spec pede exatamente o contrário para parâmetros, e reset só na troca de face.

**Alternatives considered**: Guardar `camera.position`/`controls.target` em `sessionStorage` ou estado React e reaplicar após o remount. Funciona, mas continua destruindo WebGL a cada edição e compete com o OrbitControls no meio do redesenho.

## Como aplicar a vista padrão sem recriar controles

**Decision**: Manter uma única instância de `OrbitControls`. Ao resetar, setar `camera.position` e `controls.target`, depois chamar `controls.update()` (obrigatório após mudança manual do transform, conforme docs do Three.js).

**Rationale**: A documentação e o código de `OrbitControls` recalculam a órbita esférica a partir do offset câmera→target em `update()`. Sem esse call, o próximo drag volta a um estado interno antigo.

**Alternatives considered**: `controls.reset()` com `saveState()` na vista padrão. Exigiria salvar estado por face e ainda assim sincronizar target; setar posição + update é mais direto e testável.

## Vista da face principal vs face oposta

**Decision**: Face principal: câmera no semi-espaço +Z, alvo perto da face superior (comportamento atual). Face oposta: câmera no semi-espaço −Z, alvo perto da face inferior, `camera.up` em +Y. Distância proporcional ao diâmetro de vista já usado (≈96 × 1,3).

**Rationale**: Em `token-solids.ts`, a face principal vive em Z alto (`thickness` / relevo) e a oposta em Z baixo (0 / negativo antes do `oppositeLift`). Olhar de +Z mostra a principal; olhar de −Z mostra a oposta “de cima” relativa a essa face. O `mirrorPointsX` no conteúdo oposto já deixa a marcação legível nessa vista.

**Alternatives considered**: Girar a malha 180° em Y ao trocar de face e manter a câmera em +Z. Mudaria a geometria vista pelo export mental do designer e misturaria orientação do modelo com a câmera.

## Qual face dispara o reset

**Decision**: Usar a face em edição efetiva: `design.mirror ? 'principal' : design.activeFace` (mesma regra de `MakerScreen` / `editingFaceSide`). Passar essa face como prop `viewFace` para `TokenPreview`. Reset só quando `viewFace` muda (incluindo abertura e quando ligar o espelho força `principal`).

**Rationale**: Com espelho ligado os botões de face somem e a edição é sempre a principal. Clicar de novo no seletor já ativo não muda `activeFace`, então não há reset (FR-006).

**Alternatives considered**: Observar só `design.activeFace` sem espelho. Ao ligar o espelho vindo da oposta, a câmera poderia ficar olhando o lado errado.

## Atualizar malhas sem tocar na câmera

**Decision**: Um efeito monta cena, luzes, renderer, câmera e controles uma vez (ou enquanto o mount existir). Outros efeitos trocam geometria/materiais das meshes e, separado, aplicam a pose padrão quando `viewFace` muda.

**Rationale**: Isola o gatilho de reset. Cores e sólidos novos não passam pela função de pose padrão.

**Alternatives considered**: Um único efeito com deps seletivas e `if (faceChanged) reset`. Mais fácil vazar reset quando `base` e `viewFace` mudam no mesmo tick após troca de face com redesign — o efeito separado de face ainda reseta uma vez, e o de malha não chama pose.

## Testes

**Decision**: Vitest para a função pura de pose (`principal` → +Z, `opposite` → −Z, mesma distância). Playwright no fluxo: orbitar → mudar espessura → ângulo permanece; trocar face → vista padrão da face.

**Rationale**: Pose é determinística sem WebGL. O e2e cobre o bug de remount e o reset intencional.

**Alternatives considered**: Só e2e. Deixaria a orientação ±Z sem regressão unitária barata.
