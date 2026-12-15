# Contract: tela do criador

Uma tela. Sem rotas de projeto, conta ou galeria. Textos da interface em português.

## Regiões

1. **Formato.** Sete botões, um pressionado. O pressionado é o `shape` do desenho.
2. **Conteúdo.** Quatro modos: texto, ícone, QR, SVG. Só o painel do modo ativo aparece.
3. **Medidas.** Tamanho (mm) e espessura (mm), com os limites de `data-model.md`.
4. **Anel.** Interruptor e, quando ligado, largura, recuo e afastamento do conteúdo.
5. **Estilo do detalhe.** Relevo, nivelado, baixo-relevo, mais a altura 0,6 / 0,8 / 1,2 mm.
6. **Cores.** Dois seletores, base e detalhe, cada um com amostra, nome e hex do catálogo.
7. **Pré-visualização.** Cena 3D. Arrastar gira, rolagem aproxima. Mostra `largura × profundidade × altura` em mm. A altura inclui o relevo só no estilo relevo. Enquanto a cena ou o emoji ainda carregam, um estado de preparação substitui a peça e a exportação não gera arquivo.
8. **Exportação.** Botões STL e 3MF. No modo QR, também SVG e PNG, habilitados só com `canExport`. Falha mostra alerta e não baixa arquivo parcial.

## Painéis de conteúdo

- **Texto.** Campo de até 8 caracteres e seletor sans suave ou matriz de pontos. O auxílio lista o conjunto aceito.
- **Ícone.** Seis símbolos e um campo "ou use um emoji". Erro de emoji fica no campo e fecha a exportação.
- **QR.** Tipo link, Wi-Fi ou contato. Legenda opcional. Margem padrão (4) ou compacta (2). Painel de verificação com módulo, margem, contraste e os bloqueios ou avisos. Se houver tamanho mínimo ≤ 80 mm, um botão aplica esse tamanho.
- **SVG.** Escolha de arquivo `.svg`. O rótulo mostra o nome ou o pedido para escolher um arquivo, e o limite "formas preenchidas, até 200 KB, processado neste computador".

## Privacidade visível

No Wi-Fi, a tela diz que a senha fica neste navegador e entra só no código gerado ali. Nenhum controle envia o desenho.

## O que a tela não tem

Páginas de divulgação, guias, login, projetos salvos, várias peças na mesma mesa, cores fora do catálogo.
