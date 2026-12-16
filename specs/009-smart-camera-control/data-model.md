# Data Model: Controle inteligente da câmera

## Entities

### ViewFace

Face cuja marcação a câmera deve enquadrar por padrão.

| Field | Type | Notes |
|-------|------|-------|
| side | `'principal' \| 'opposite'` | Mesmo `FaceSide` do domínio |

**Derivation**: `viewFace = design.mirror ? 'principal' : design.activeFace`.

**Transitions**:
- Abertura → `principal`
- Clique em Face oposta (espelho off) → `opposite`
- Clique em Face principal → `principal`
- Ligar espelho → `principal` (e `activeFace` já vai para `principal` hoje)
- Clique no seletor já ativo → sem transição

### CameraPose

Enquadramento padrão (não o estado livre do OrbitControls).

| Field | Type | Notes |
|-------|------|-------|
| position | `{ x, y, z }` | Posição da câmera |
| target | `{ x, y, z }` | Alvo de `OrbitControls.target` |
| up | `{ x, y, z }` | Sempre `(0, 1, 0)` nesta feature |

**Rules**:
- `principal`: `position.z > target.z` (olhar do +Z)
- `opposite`: `position.z < target.z` (olhar do −Z)
- Distância câmera–alvo igual nas duas faces (mesmo fator de diâmetro de vista)
- `up` permanece +Y nas duas vistas

### SessionViewpoint (runtime only)

Estado atual nos refs Three.js após o designer orbitar/zoomar. Não é serializado no `TokenDesign`. Descartado ao desmontar o preview ou recarregar a página.

**Invalidation**:
- Mudança de `ViewFace` → substituir por `CameraPose` padrão da nova face
- Mudança de parâmetros da peça → **não** invalidar

## Relationships

```text
TokenDesign.activeFace + mirror ──derives──► ViewFace
ViewFace ──selects──► CameraPose (default)
OrbitControls session ──overrides──► SessionViewpoint until ViewFace changes
```

## Out of scope

- Persistência do ângulo no `TokenDesign` ou em storage
- Botão dedicado de reset
- Vistas laterais ou isométricas como padrão
