# Data Model: Presets salvos do modelo

## Entities

### ModelPreset

Configuração nomeada persistida no armazenamento local.

| Field | Type | Rules |
|-------|------|--------|
| `id` | string (UUID) | Obrigatório; estável entre saves do mesmo item |
| `displayName` | string | Após trim, não vazio; único na lista sob `nameKey` |
| `nameKey` | string | `displayName` trim + lower-case; chave de colisão/overwrite |
| `savedAt` | string (ISO-8601) | Atualizado a cada gravação bem-sucedida |
| `design` | `TokenDesign` | Snapshot completo da peça (ver domínio existente) |

### PresetStoreDocument

Documento raiz em `localStorage`.

| Field | Type | Rules |
|-------|------|--------|
| `version` | `1` | Literal; versão atual do schema |
| `presets` | `ModelPreset[]` | Lista; ordem de exibição = última gravação mais recente primeiro (ou ordem estável documentada na UI) |

### WorkingSession (UI / memória)

Estado de sessão no `MakerScreen`, não persistido ao fechar a aba.

| Field | Type | Rules |
|-------|------|--------|
| `design` | `TokenDesign` | Peça em edição |
| `activePresetId` | `string \| null` | `null` = modelo novo/padrão sem preset nomeado ativo |
| `savedSnapshot` | `TokenDesign` | Último estado considerado “salvo” (após load, save ou new) |
| `isDirty` | boolean (derivado) | `!designEquals(design, savedSnapshot)` |

### Default Model

`createDefaultTokenDesign()` → mesmos valores de `initialTokenDesign` (cópia profunda). Usado por “novo modelo” e como `savedSnapshot` inicial quando não há preset ativo.

## Validation

- Nome: trim; rejeitar se string resultante for vazia.
- Unicidade: dois presets não podem compartilhar o mesmo `nameKey`; tentativa de save com `nameKey` existente exige confirmação de overwrite e atualiza o preset existente (`id` permanece).
- `design` ao carregar: deve passar por `parseTokenDesign`; falha → preset inválido, não aplicado automaticamente.
- Campos de `TokenDesign` seguem enums e limites já definidos em `token-design.ts` / `validate.ts`.

## State transitions

```text
[Novo/padrão, dirty=false]
  --editar--> [Novo/padrão, dirty=true]
  --salvar (nome novo)--> [Preset ativo, dirty=false]
  --salvar (overwrite)--> [Preset ativo, dirty=false]

[Preset ativo, dirty=false]
  --editar--> [Preset ativo, dirty=true]
  --salvar (mesmo / overwrite)--> [Preset ativo, dirty=false]
  --trocar preset (limpo)--> [Outro preset, dirty=false]
  --trocar preset (dirty)--> diálogo → save | discard | cancel
  --novo modelo (limpo ou após diálogo)--> [Novo/padrão, dirty=false]

[Preset inválido na lista]
  --carregar--> aviso; design atual intacto
  --remover--> sai da lista
```

## Relationships

- Um `WorkingSession` referencia no máximo um `ModelPreset` via `activePresetId`.
- `ModelPreset.design` é independente do `WorkingSession.design` até um load/save explícito.
- Câmera / preview não possui entidade neste modelo.
