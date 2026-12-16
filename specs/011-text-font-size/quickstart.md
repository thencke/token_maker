# Quickstart: Validar tamanho fixo da fonte

## Prerequisites

```bash
npm install
npm run dev
```

App em `http://localhost:5173` (ou porta do Vite).

## Cenário A — Campo e preview (US1)

1. Abrir a ficha padrão (texto `+10`).
2. Nos controles do elemento de texto, localizar o campo de tamanho da fonte (mm).
3. Alterar para `10`, depois para `4`.
4. **Esperado**: a pré-visualização 3D muda a altura da letra a cada troca; conteúdo e fonte permanecem; download 3MF/STL usa a última altura.

## Cenário B — Sem resize no texto (US2)

1. Abrir **Reposicionar**.
2. Selecionar o texto `+10`.
3. **Esperado**: moldura possível; **nenhuma** alça `data-handle`; arrastar move o texto.
4. Selecionar um ícone (adicionar se preciso).
5. **Esperado**: alças de resize presentes.

## Cenário C — Espelho (US3)

1. Adicionar texto na principal com `fontSizeMm = 8`.
2. Espelho desligado: na face oposta, outro tamanho — principal não muda.
3. Ligar espelho: alterar tamanho na principal — oposta acompanha.

## Cenário D — Preset legado

1. Carregar preset JSON antigo sem `fontSizeMm` (ou limpar o campo no storage e recarregar).
2. **Esperado**: textos abrem com `6` mm; posição preservada; sem “zoom” residual de `scale` antigo.

## Automated smoke

```bash
npm test
npm run build
```

Cobrir pelo menos: clamp/default, parse sem `fontSizeMm`, contorno com altura ≈ valor pedido.
