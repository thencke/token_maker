# Data Model: Tamanho fixo da fonte de texto

## Entities

### TextContent (extended)

| Field | Type | Rules |
|-------|------|--------|
| `kind` | `'text'` | Discriminator |
| `label` | `string` | Conteúdo; vazio → sem contornos |
| `font` | `TextFont` | Lista fixa existente |
| `remoteFont` | `RemoteFont?` | Google Fonts opcional |
| `fontSizeMm` | `number` | **Novo.** Altura alvo da maiúscula em mm. Obrigatório no modelo em memória. Inclusive `2..20`. Default `6` |

### FaceElement (behavior notes)

| Field | Behavior for text |
|-------|-------------------|
| `offsetXmm` / `offsetYmm` | Reposicionamento permitido |
| `scaleX` / `scaleY` | Devem permanecer `1` para `content.kind === 'text'`; resize por alças desabilitado |
| `contentPaddingMm` | Continua definindo afastamento / área útil de cabimento; **não** define altura da letra |

### Constants (domain)

| Name | Value | Use |
|------|-------|-----|
| `minTextFontSizeMm` | `2` | Limite inferior (FR-007) |
| `maxTextFontSizeMm` | `20` | Limite superior (FR-007) |
| `defaultTextFontSizeMm` | `6` | Novos textos e migração (FR-008, FR-012) |

## Validation

- `clampTextFontSizeMm(value)` → finito, clamp para `[2, 20]`, senão `6`.
- Ao criar texto (`createFaceElement` default, `initialTokenDesign`, “adicionar elemento” texto): `fontSizeMm: 6`.
- Parse de preset/JSON: ausente/ inválido → `6`; texto com scale ≠ 1 → `scaleX = scaleY = 1`.

## Relationships

- Um `FaceElement` com `content.kind === 'text'` tem exatamente um `fontSizeMm`.
- Com `design.mirror === true`, a face oposta compartilha o mesmo `FaceDesign` da principal; o tamanho espelha automaticamente.
- Pré-visualização 3D e export usam os mesmos contornos gerados a partir de `fontSizeMm`.

## State transitions

| Event | Effect |
|-------|--------|
| Designer edita campo de tamanho | `content.fontSizeMm` ← clamp(value); contornos regenerados |
| Designer move texto no diálogo | só `offset*`; `fontSizeMm` e scale inalterados |
| Designer tenta resize em texto | UI não oferece alças; scale permanece 1 |
| Load preset sem `fontSizeMm` | `fontSizeMm = 6`, offsets preservados, scale texto → 1 |
| Troca de fonte / label | `fontSizeMm` preservado |
