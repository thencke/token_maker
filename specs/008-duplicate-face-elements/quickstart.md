# Quickstart: Duplicar elementos da ficha

## Pré-requisitos

Dependências já instaladas (`npm install`). Nenhuma biblioteca nova.

## Testes automáticos

```sh
npm test
npm run test:e2e
```

O que precisa passar:

- `tests/domain/elements.test.ts`: a cópia na mesma face e na outra segue [duplicate-element.md](contracts/duplicate-element.md). Seis elementos recusam. O espelho recusa a outra face e repete a lista. Editar a cópia não altera o original.
- `tests/e2e/duplicate-element.spec.ts`: o menu do controle "1 Texto" duplica na mesma face e, com o espelho desligado, leva a marca para a face oposta. O botão de adicionar não abre esses itens.

## Conferência manual

1. `npm run dev` e abrir a ficha inicial.
2. No controle "1 Texto", abrir o menu de contexto e escolher Duplicar. A lista mostra "2 Texto" selecionado, com "+10" igual ao primeiro.
3. Mudar o segundo texto para "+20" e confirmar que o primeiro continua "+10".
4. Com o espelho desligado, duplicar "1 Texto" na outra face. A edição vai para a face oposta e o "+10" aparece lá. A face principal continua com os dois textos.
5. Encher uma face até seis e confirmar que o comando daquele destino fica indisponível, com a frase do limite, e a lista não cresce.
6. Ligar o espelho e confirmar que Duplicar na outra face fica indisponível, com a frase de que a face oposta repete a principal.
