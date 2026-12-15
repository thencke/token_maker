# Data model: Criador local de componentes de jogo

Estado em memória da aba. Não há banco, arquivo de projeto nem conta. Recarregar a página volta ao desenho inicial.

## TokenDesign

Um desenho de peça.

| Campo | Tipo | Inicial | Regras |
| --- | --- | --- | --- |
| shape | Shape | `square` | Um de `circle`, `triangle`, `square`, `pentagon`, `hexagon`, `heptagon`, `octagon` |
| sizeMm | number | 32 | 18 a 80, passo 1 |
| thicknessMm | number | 3 | 1,6 a 8, passo 0,2 |
| content | Content | texto `+10`, fonte `sans` | Exatamente um conteúdo |
| ring | Ring | ligado, largura 1,9, recuo 0, afastamento 4 | Ver Ring |
| featureStyle | FeatureStyle | `raised` | `raised`, `flush`, `engraved` |
| detailHeightMm | 0.6 \| 0.8 \| 1.2 | 0.8 | Só esses três valores |
| baseColor | FilamentColor | Dark Gray `#545454` | Item do catálogo |
| detailColor | FilamentColor | Gold `#E4BD68` | Item do catálogo |

Relação: um `TokenDesign` tem um `Content`, um `Ring` e duas `FilamentColor`.

## Ring

| Campo | Tipo | Regras |
| --- | --- | --- |
| enabled | boolean | Desligado: largura e recuo não entram na peça; o afastamento do conteúdo continua valendo |
| widthMm | number | Mínimo 0,6. Máximo: cabe na face sem cruzar o conteúdo |
| insetMm | number | Mínimo 0. O anel não sai da borda |
| contentPaddingMm | number | Medido da borda externa. Mínimo: borda interna do anel quando o anel está ligado; caso contrário, o mínimo que ainda deixa área útil |

Área útil do conteúdo = tamanho menos duas vezes o afastamento, e por fora do anel.

## Content

Tipo discriminado.

### TextContent

| Campo | Regras |
| --- | --- |
| kind `text` | |
| label | Até 8 caracteres. Conjunto: `A–Z`, `a–z`, `0–9`, espaço, `+`, `−`, `!`, `?` |
| font | `sans` ou `dots` |

### IconContent

| Campo | Regras |
| --- | --- |
| kind `icon` | |
| icon | `star`, `heart`, `shield`, `bolt`, `skull`, `check` |
| emoji | Vazio, ou um grafema que a fonte incluída desenha. Preenchido substitui o ícone |

Emoji vazio no sentido de campo em branco usa o ícone. Texto que não é um emoji único, ou emoji ausente da fonte, é estado inválido e bloqueia exportação.

### QrContent

| Campo | Regras |
| --- | --- |
| kind `qr` | |
| payload | `QrLink`, `QrWifi` ou `QrContact` |
| caption | Opcional, até 12 caracteres, mesmo conjunto do texto |
| quietZoneModules | 4 (padrão) ou 2 (compacta) |

Carga codificada, já no formato final, com no máximo 512 caracteres.

### SvgContent

| Campo | Regras |
| --- | --- |
| kind `svg` | |
| fileName | Nome mostrado na tela |
| svgText | Até 200 KB, no máximo 64 formas preenchidas, raiz `svg`. Texto e traço sem preenchimento são rejeitados |

## QR payloads

### QrLink

| Campo | Regras |
| --- | --- |
| url | Obrigatório. Só `http` e `https`. Sem esquema, tratar como `https://` |

### QrWifi

| Campo | Regras |
| --- | --- |
| ssid | Obrigatório |
| security | `WPA`, `WEP` ou `nopass`. Senha obrigatória salvo `nopass` |
| password | Obrigatória se a rede não for aberta |
| hidden | boolean |

Forma codificada: `WIFI:T:{security};S:{ssid};P:{password};H:{true\|false};;`. Caracteres `\ ; , : "` na rede e na senha são escapados.

### QrContact

| Campo | Regras |
| --- | --- |
| name | Obrigatório, até 80 |
| company | Opcional, até 80 |
| phone | Opcional, até 40 |
| email | Opcional, até 120 |
| website | Opcional, endereço web |

Pelo menos um entre phone, email e website. Saída: vCard 3.0.

## FilamentColor

| Campo | Regras |
| --- | --- |
| name | Nome do catálogo |
| hex | `#RRGGBB` exatamente como no catálogo |

Catálogo, nesta ordem:

| Nome | Hex |
| --- | --- |
| Jade White | `#FFFFFF` |
| Beige | `#F7E6DE` |
| Light Gray | `#D1D3D5` |
| Silver | `#A6A9AA` |
| Gray | `#8E9089` |
| Dark Gray | `#545454` |
| Blue Grey | `#5B6579` |
| Black | `#000000` |
| Magenta | `#EC008C` |
| Pink | `#F55A74` |
| Hot Pink | `#F5547C` |
| Maroon Red | `#9D2235` |
| Red | `#C12E1F` |
| Orange | `#FF6A13` |
| Pumpkin Orange | `#FF9016` |
| Gold | `#E4BD68` |
| Sunflower Yellow | `#FEC600` |
| Yellow | `#F4EE2A` |
| Bright Green | `#BECF00` |
| Bambu Green | `#00AE42` |
| Mistletoe Green | `#3F8E43` |
| Bronze | `#847D48` |
| Cocoa Brown | `#6F5034` |
| Brown | `#9D432C` |
| Turquoise | `#00B1B7` |
| Cyan | `#0086D6` |
| Blue | `#0A2989` |
| Cobalt Blue | `#0056B8` |
| Purple | `#5E43B7` |
| Indigo Purple | `#482960` |

## QrPreflight

Derivado de `TokenDesign` quando o conteúdo é QR. Não é editável.

| Campo | Significado |
| --- | --- |
| status | `ready`, `caution` ou `blocked` |
| canExport | `blocked` é falso. `caution` e `ready` são verdadeiros se a carga é válida |
| blockers | Módulo &lt; 1,26 mm; contraste &lt; 4,5; detalhe não mais escuro que a base; estilo `engraved`; carga inválida ou acima de 512 caracteres |
| cautions | Margem de 2 módulos |
| contrastRatio | Número |
| darkOnLight | boolean |
| moduleSizeMm | Número, ou vazio se a carga é inválida |
| minimumSizeMm | Tamanho de peça sugerido para o módulo mínimo. A ação de aplicar só existe se esse valor for ≤ 80 |

## ExportResult

| Campo | Significado |
| --- | --- |
| kind | `stl`, `3mf`, `svg` ou `png` |
| blob | Arquivo completo, ou ausência se `canExport` é falso ou a geometria falhou |
| filename | Identifica o tipo de conteúdo e o rótulo visível |
| error | Vazio, ou pedido para tentar de novo ou simplificar o desenho |

## Transições

```text
edição válida (texto, ícone ou SVG)
  -> pré-visualização pronta
  -> STL e 3MF liberados

edição de emoji
  -> convertendo
  -> pronto, ou erro (exportação fechada)

edição de QR
  -> preflight ready: exportação aberta
  -> preflight caution: exportação aberta e aviso visível
  -> preflight blocked: STL, 3MF, SVG e PNG fechados

geometria falha na exportação
  -> nenhum arquivo; mensagem de falha
  -> o desenho permanece editável

recarregar a página
  -> TokenDesign inicial
```

Valores numéricos fora da faixa não substituem o último valor válido.
