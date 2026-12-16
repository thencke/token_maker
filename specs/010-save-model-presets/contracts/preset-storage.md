# Contract: Preset storage

## Storage key

`token-maker.presets.v1`

## Document shape

```json
{
  "version": 1,
  "presets": [
    {
      "id": "uuid",
      "displayName": "Ficha ferramentas",
      "nameKey": "ficha ferramentas",
      "savedAt": "2026-12-16T22:00:00.000Z",
      "design": { }
    }
  ]
}
```

`design` MUST be a JSON object conforming to `TokenDesign` as validated by `parseTokenDesign`.

## Operations

| Operation | Behavior |
|-----------|----------|
| `listPresets()` | Lê o documento; se ausente, devolve `[]`. Se JSON inválido, devolve erro tipado sem limpar a chave automaticamente. |
| `savePreset({ name, design, overwriteId? })` | Normaliza nome; se `nameKey` colide e não há confirmação/overwrite, falha com código `needs-overwrite`. Em sucesso, upsert pelo `id` (novo UUID ou o existente) e atualiza `savedAt`. |
| `deletePreset(id)` | Remove da lista; idempotente se id ausente. |
| `getPreset(id)` | Devolve o preset ou `null`. |

## Errors

| Code / case | User-facing intent |
|-------------|-------------------|
| Empty name | Pedir nome válido |
| `needs-overwrite` | Pedir confirmação antes de substituir |
| Quota / SecurityError | Informar que não foi possível salvar; não marcar como salvo |
| Parse failure on load | Avisar; não aplicar design |

## Name rules

- Trim leading/trailing whitespace for `displayName`.
- `nameKey = displayName.trim().toLowerCase()` (locale-insensitive ASCII lower is acceptable if documented; prefer Unicode lower).
- Empty after trim → invalid.
