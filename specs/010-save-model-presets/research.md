# Research: Presets salvos do modelo

## Onde guardar

**Decision**: Um único documento JSON em `localStorage` sob a chave `token-maker.presets.v1`, contendo `{ version: 1, presets: ModelPreset[] }`.

**Rationale**: Um blob versionado permite migrar o schema depois e evita espalhar chaves por preset. A spec exige persistência só no navegador/origem, sem conta.

**Alternatives considered**: IndexedDB (melhor para SVG grandes) — mais código e async; adiar até a quota do `localStorage` se tornar problema real. Uma chave por preset — listagem e atomicidade piores.

## O que entra no snapshot

**Decision**: Persistir o `TokenDesign` completo (shape, medidas, cores, mirror, faces, elementos, conteúdo incluindo `svgText` e `remoteFont`). Excluir câmera, erros de UI (`svgErrors`, `exportError`) e estado de diálogos.

**Rationale**: FR-002 pede reconstituição da mesma peça. A câmera já é sessão de preview (spec 009 / assumption da 010).

**Alternatives considered**: Omitir `svgText` e guardar só o nome do arquivo — quebraria a reconstituição offline do SVG.

## Dirty / equality

**Decision**: Manter `savedSnapshot: TokenDesign` (cópia profunda) e `activePresetId: string | null`. Dirty = `!designEquals(design, savedSnapshot)`. Após save/load/new bem-sucedidos, atualizar o snapshot. Comparação estrutural estável (ordenar chaves / serialização canônica ou deep-equal tipado), sem incluir campos fora de `TokenDesign`.

**Rationale**: FR-011 exige indicação de não salvo. Comparar com o último snapshot evita falsos dirty por referência de objeto.

**Alternatives considered**: Hash só dos campos “importantes” — frágil quando novos campos entram no design. Dirty flag manual em cada `update` — fácil esquecer no pipeline de `fitDesign`.

## Novo modelo padrão

**Decision**: Expor `createDefaultTokenDesign()` que devolve `structuredClone(initialTokenDesign)` (ou factory equivalente), nunca reutilizar a referência mutável do constante exportado.

**Rationale**: `useState(initialTokenDesign)` hoje compartilha a referência; mutações acidentais ou reset por referência quebrariam o “zerado”.

**Alternatives considered**: Reset campo a campo — duplica a definição do default e diverge com o tempo.

## Nomes e overwrite

**Decision**: `normalizePresetName(raw)` = trim; identidade = `normalizePresetName(name).toLocaleLowerCase('pt-BR')` (ou `toLowerCase`). Nome vazio após trim é inválido. Colisão → fluxo de overwrite com confirmação explícita; ao sobrescrever, atualizar `design`/`savedAt` e preferir manter o `displayName` já existente ou o texto digitado normalizado (trim), sem criar segundo item.

**Rationale**: FR-008 e edge case de maiúsculas/espaços.

**Alternatives considered**: IDs estáveis separados do nome exibido + rename dedicado — útil, mas a spec permite overwrite por nome; id interno (`crypto.randomUUID`) ainda assim ajuda deletes estáveis no seletor.

## Diálogos

**Decision**: Reutilizar o padrão visual de `PlacementDialog` (overlay fixed, `role="dialog"`, Escape cancela): `UnsavedChangesDialog` (salvar / descartar / cancelar) e `SavePresetDialog` (nome novo ou escolher existente + confirmar overwrite). Sem nova dependência de Dialog shadcn nesta feature.

**Rationale**: Já existe no projeto; mantém consistência e evita CLI/shadcn extra.

**Alternatives considered**: `window.confirm` — pobre UX e sem escolha salvar+nome. AlertDialog shadcn — ok, mas fora do padrão já usado no maker.

## Falha de storage e parse

**Decision**: Operações de escrita encapsulam `QuotaExceededError` / `SecurityError` e devolvem resultado tipado `{ ok: false, message }`. Leitura com JSON inválido ou design que falha no parse: preset marcado inválido na lista (ou omitido com aviso), sem aplicar ao `design` atual sem confirmação; permitir delete.

**Rationale**: FR-013 e edge case de corrupção/incompatibilidade.

**Alternatives considered**: Silenciar erros — viola a spec. Migrar automaticamente campos desconhecidos sem avisar — arriscado; versão `1` estrita + parse rejeita o desconhecido crítico.

## fitDesign e baseline

**Decision**: Depois de carregar um preset ou criar default, deixar o efeito existente de `fitDesign` rodar; se ele ajustar o design, atualizar também `savedSnapshot` para o resultado fitted (ou aplicar fit de forma síncrona antes de setar snapshot), para não marcar dirty só por clamp automático.

**Rationale**: Evita “não salvo” fantasma ao abrir um preset válido.

**Alternatives considered**: Ignorar dirty nos primeiros N ms — frágil.

## Testes

**Decision**: Vitest com `localStorage` mock/jsdom para storage, parse e equality. Playwright: salvar nomeado → reload → aparece no seletor → carrega; novo modelo com save e com discard; overwrite com confirmação.

**Rationale**: Domínio puro cobre FR-008/013; e2e cobre FR-001–007 e fluxos de diálogo.

**Alternatives considered**: Só e2e — deixaria normalização e parse sem regressão barata.
