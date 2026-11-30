# RabbITech — Cadastro e listagem de leads

Tela em React 19 + Vite + TypeScript para cadastrar e listar leads, consumindo a `rabbitech-api` por HTTP de verdade (sem dados mockados). Teste técnico da Semana 2.

## Como executar

Pré-requisito: Node.js ≥ 20.19.

1. **API** (terminal 1):

   ```bash
   cd rabbitech-api
   node src/server.js
   ```

   Ela sobe em `http://localhost:3001`.

2. **Front-end** (terminal 2), na pasta deste projeto:

   ```bash
   npm install
   npm run dev
   ```

   Abra o endereço que o Vite mostrar no terminal (normalmente `http://localhost:5173`).

Outros comandos: `npm run build` (checagem de tipos e build) e `npm run lint`.

A API atrasa de 300 a 800 ms e falha de propósito em cerca de 10% das chamadas. Para testar sem falhas ou com falha em todas as chamadas, use a variável `FAIL_RATE` (0 ou 1) ao subir a API; os detalhes estão no README dela.

## Funcionalidades

- **Listagem** com nome, e-mail, telefone, origem, status e data de criação.
- **Paginação no servidor** (`page` e `limit=10`), com página atual e total de páginas.
- **Filtro por status** (Todos, Novo, Em contato, Convertido), aplicado no servidor; ao mudar o filtro, volta à página 1. Em "Todos", o parâmetro `status` não é enviado.
- **Carregando, erro e nova tentativa:** aviso de carregamento sem esconder a tabela, mensagem de erro e botão "Tentar Novamente".
- **Cadastro** com nome, e-mail, telefone e origem, validação de campos obrigatórios e de e-mail, e mensagens de sucesso e de erro (inclusive a mensagem devolvida pela API no 400).

## Estrutura

```
src/
  api/leads.ts        chamadas HTTP (request, listLeads, createLead)
  components/         Filtro.tsx, Toast.tsx
  pages/              Listagem.tsx, Cadastro.tsx
  types/Lead.ts       tipos e constantes (status e origens)
  routes.tsx, main.tsx
```

## Decisões técnicas

- **Requisições concorrentes:** o efeito da listagem cria um `AbortController` a cada execução e o cancela no cleanup, então a resposta de uma consulta antiga nunca chega a sobrescrever a mais recente. Escolhi o `AbortController` em vez de uma flag local porque ele cancela a requisição antiga, em vez de só ignorar a resposta quando ela chegar. O `request()` deixa o `AbortError` passar sem virar "falha de conexão", e o `catch` da listagem confere `signal.aborted`.
- **O que foi pedido x o que está na tela:** `page` guarda a página pedida e `shownPage` a página a que os dados da tela pertencem; o mesmo vale para o filtro (`filterStatus` e `shownFilter`). Isso evita que o indicador de página ou as linhas mostradas contradigam o que o usuário vê.
- **Quando uma requisição falha:** ao trocar de página, a lista anterior continua na tela com a mensagem de erro, para a tela não piscar vazia. Ao trocar de filtro, as linhas antigas somem, porque pertencem a outra consulta. Em ambos os casos o botão "Tentar Novamente" repete a requisição que o usuário pediu.
- **`request()` centralizado:** concentra a falha de rede, a leitura da mensagem de erro do servidor (`error.message`) e o cancelamento, para que nenhum componente conheça detalhes de HTTP.
- **Tipos:** status e origens são objetos `as const`, e os tipos saem deles, de modo que os valores usados nos `<select>` e os tipos vêm de uma fonte só. O valor "Todos" existe apenas na interface (`LeadStatusFilter`) e nunca é enviado à API.
- **Rotas:** usei o `react-router` para separar a listagem e o cadastro em duas telas, cada uma com sua URL. A biblioteca não era exigida pelo teste; foi uma escolha minha, para deixar a aplicação mais dividida.
- **Cadastro:** o formulário tem os quatro campos pedidos; o status do lead fica a cargo da API. Se o envio falha, os campos continuam preenchidos, e o botão fica bloqueado durante o envio para evitar cadastro duplicado. Além do exigido (campos obrigatórios e e-mail válido), há tamanho mínimo do nome e máscara de telefone.
- **Estilos:** Usei o CSS modules para estilizar a aplicação.
- **Paginação como componente:** não extraí um componente próprio, porque ela só é usada na listagem.

## Limitações conhecidas

- Se falhar a requisição ao trocar de filtro, o indicador de página e os botões "Anterior" e "Próxima" continuam os do filtro anterior.
- Não há testes automatizados; os cenários de falha foram testados à mão (`FAIL_RATE`, API parada, e-mail duplicado e trocas rápidas de filtro).
- As funções que não eram exigidas (máscara de telefone, Toast) existem sem testes próprios.

## Uso de IA

Usei o **Claude** (Anthropic) ao longo do trabalho, como mentor e revisor de código.

**Em quais partes:**

- **Planejamento:** leitura do PDF e do código da API, e divisão do trabalho em etapas.
- **Explicação de conceitos:** estado e renderização, `useEffect` e cleanup, `AbortController`, tipagem em TypeScript e o comportamento do `fetch`.
- **Revisão do meu código:** a IA apontou problemas que eu corrigi, como o `createLead` que devolvia o envelope da resposta em vez do lead, a mensagem de erro do servidor que não chegava ao usuário depois de uma refatoração, e a tabela que piscava vazia durante o carregamento.
- **README e commits:** este README foi esboçado por mim e revisado pela IA, e algumas mensagens de commit foram ajustadas. 

O código dos componentes e das funções foi escrito por mim; a IA deu exemplos de sintaxe em outros assuntos e apontou erros, mas não escreveu essas partes.

**Sugestões que recusei ou corrigi:**

1. **Remover o `react-router`.** A IA recomendou ficar numa tela só, porque o teste não exige navegação. Mantive as rotas, para dividir listagem e cadastro em telas.
2. **Mensagem na própria tela em vez de toast.** A IA recomendou a mensagem fixa no formulário, para evitar mais peças. Criei um `Toast` próprio, porque queria feedback que não ocupasse o layout. 
3. **Extrair um componente de paginação.** A IA sugeriu; decidi não extrair, porque o componente só seria usado em um lugar.
