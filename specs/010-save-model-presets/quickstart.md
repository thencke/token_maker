# Quickstart: Presets salvos do modelo

## Prerequisites

- Node.js e deps: `npm install`
- App: `npm run dev` (ou Playwright webServer via `npm run test:e2e`)

## Unit

```bash
npm test -- tests/domain/design-equality.test.ts tests/domain/preset-parse.test.ts tests/domain/preset-storage.test.ts
```

Esperado:

- Nomes: trim, vazio inválido, colisão case-insensitive
- `designEquals` / clone estáveis
- Round-trip save/list/load; quota/erro não marca sucesso
- Parse rejeita design inválido

## E2E

```bash
npm run test:e2e -- tests/e2e/model-presets.spec.ts
```

Cenários mínimos:

1. Alterar um parâmetro → Salvar como “Ficha ferramentas” → reload → preset na lista → selecionar → peça reconstituída
2. Dois presets → alternar no seletor → peça e preview acompanham
3. Peça dirty → Novo modelo → Descartar → volta ao padrão; Salvar com nome → grava e volta ao padrão
4. Salvar com nome existente → confirmar overwrite → load mostra só a versão nova
5. Dirty → trocar preset → Cancelar → peça e seletor inalterados

## Manual smoke

1. Abrir o maker, ajustar formato/texto, **Salvar** com nome.
2. Recarregar a página; abrir o seletor; carregar o preset.
3. Editar sem salvar; indicador “não salvo”; **Novo**; escolher descartar ou salvar.
4. Confirmar que a câmera não “volta” de um ângulo salvo (câmera fora do preset).
