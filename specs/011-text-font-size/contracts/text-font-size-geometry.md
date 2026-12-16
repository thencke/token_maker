# Contract: Geometria tipográfica por `fontSizeMm`

## Surface

Pipeline `contentContours` → preview (`token-solids` / preview) e export (STL/3MF/SVG/PNG).

## Inputs

- `TextContent.label`, `font` / `remoteFont`, `fontSizeMm`
- Caixa útil (`boxWidth`/`boxHeight` / padding) **não** define a altura da letra

## Outputs

1. Contornos em coordenadas mm da face, centralizados no elemento.
2. Altura da maiúscula de referência ≈ `fontSizeMm` (± 0,1 mm) para a fonte ativa (lista fixa ou Google Fonts + fallback Sans).
3. Quebras só em `\n` explícitos (comportamento atual de `splitExplicitLines`).
4. Sem `growToFit` para preencher a caixa útil.
5. Fonte “dots”: amostra raster derivada do mesmo tamanho tipográfico (não de `min(box)/14` adaptativo à caixa).

## Invariants

- Mesmo `TextContent` produz os mesmos contornos na pré-visualização e no arquivo baixado.
- Aviso de traço fino (`measurePrint`) opera sobre esses contornos.
