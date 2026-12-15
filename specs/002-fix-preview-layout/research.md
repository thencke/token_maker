# Research: Corrigir pré-visualização e layout do criador

## 1. O texto não entra na face

- **Decision**: Tratar o texto como um sólido de detalhe próprio e unir esse sólido à faixa do anel. O teste de regressão deixa de olhar só a caixa do corpo. Ele compara uma peça com texto e a mesma peça sem texto: o detalhe com "+50" precisa ter mais área projetada na face do que o anel sozinho.
- **Rationale**: O teste atual mede a caixa de 32 × 32 × 3,8 mm. Essa caixa já fecha com o anel, então "+50" pode sumir e o teste continua verde. Na tela, a face fica lisa e só a faixa dourada aparece. Os contornos da fonte são gerados e depois entregues ao mesmo `CrossSection` da faixa. Contorno aberto, furo de letra ou união com a regra de preenchimento errada descarta o texto sem falhar a geração.
- **Alternatives considered**: Aumentar a fonte até “aparecer” rejeitado, porque o texto pode continuar fora da malha de detalhe. Pintar o texto só na pré-visualização, separado do sólido, rejeitado, porque o arquivo baixado precisa do mesmo relevo.

## 2. Desligar o anel apaga a peça

- **Decision**: Anel desligado significa faixa ausente, não seção vazia. Se o detalhe não existir, a peça é só o corpo. Uma falha ao montar o detalhe não apaga o último corpo válido. `Manifold.cube([0, 0, 0])` e um `CrossSection` sem contornos deixam de ser o caminho quando o anel está desligado.
- **Rationale**: Hoje, sem anel, o código cria uma seção vazia e, se o texto também não virou sólido, cai num cubo de tamanho zero. Essa construção é inválida, a geração rejeita a peça inteira e a pré-visualização recebe nulo. O corpo, que era válido, some junto.
- **Alternatives considered**: Esconder o erro e manter a malha antiga sem avisar rejeitado, porque a spec pede mensagem quando ainda não houver modelo. Limpar a cena a cada falha rejeitado, porque é o bug atual.

## 3. Página sem rolagem

- **Decision**: A tela ocupa a altura da janela (`100dvh`) e não deixa o documento rolar. A coluna de parâmetros é a única região com `overflow-y: auto`. A pré-visualização e a barra de download ficam na coluna fixa. Abaixo de 1024 px, os parâmetros ficam acima, com a pré-visualização limitada ao restante da altura.
- **Rationale**: O layout atual usa altura mínima da página e coloca o download depois da grade. Os controles passam da janela e a página inteira rola, levando a peça embora.
- **Alternatives considered**: Encolher a fonte dos controles até caber sem rolagem nenhuma rejeitado, porque a spec permite rolagem na lista. Fixar só o canvas com a página ainda rolando rejeitado, porque o pedido é a página sem barra.

## 4. Aparência com shadcn/ui

- **Decision**: Trocar os controles visuais pelo conjunto shadcn/ui no app Vite + React + Tailwind CSS 4 já existente. Inicializar com `npx shadcn@latest init` (estilo atual da documentação, `components.json`, alias `@/*`, variáveis CSS). Adicionar button, input, select, switch e label. O utilitário `cn` fica em `src/lib/utils.ts` e os componentes em `src/components/ui`. O tema continua escuro.
- **Rationale**: O designer pediu esse conjunto. A documentação atual do shadcn cobre projeto Vite existente: o init configura dependências, `cn` e variáveis; o alias `@/*` aponta para `src/*`. Não é preciso recriar o app.
- **Alternatives considered**: Manter as classes do conjunto atual e só ajustar cor rejeitado, porque o pedido nomeia shadcn. Instalar outro kit em paralelo rejeitado, porque dois sistemas de controle na mesma tela quebram a consistência pedida.

## Clarifications resolved

Nenhum `NEEDS CLARIFICATION` permanece. A constituição do repositório continua um modelo não ratificado.
