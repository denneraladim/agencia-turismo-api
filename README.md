

# Agência de Turismo API (Node)

API back-end para gerenciamento de agência de turismo, feita com Node.js, TypeScript e Express.

> Projeto em fase inicial: há a rota de verificação `/health`, login, usuários e o CRUD de destinos, ainda sem banco de dados.

## Como rodar este projeto?

      git clone https://github.com/denneraladim/agencia-turismo-api.git

## Criação do projeto

      npm init -y

## Bibliotecas

      npm i express
      npm i dotenv
      npm i --save-dev typescript tsx @types/node@22
      npm i --save-dev @types/express
      npm i swagger-ui-express swagger-jsdoc
      npm i --save-dev @types/swagger-ui-express @types/swagger-jsdoc
      npm i bcryptjs jsonwebtoken express-rate-limit
      npm i --save-dev @types/jsonwebtoken
      npm i cors
      npm i --save-dev @types/cors

## Acesse a pasta do seu projeto no seu terminal

      cd agencia-turismo-api
      npm install

## Inicie a aplicação

      npm run dev

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (ele não vai para o GitHub). Nunca publique os valores.

- `MODO_DESENVOLVIMENTO`: `true` só no seu computador, liga o Swagger.
- `JWT_SECRET`: texto longo e aleatório, usado para assinar o token do login.
- `ADMIN_SENHA`: senha inicial de Ana e Bruno, criados só em modo de desenvolvimento.
- `ADMIN_DEMO`: `true` liga o acesso de demonstração (`POST /login/demo`), em que **qualquer visitante vira Admin, sem senha**. Já vem ligado em modo de desenvolvimento.
- `FRONTEND_URL`: endereço do site, liberado para chamar a API e usado no link de redefinição de senha. Para liberar mais de um, separe por vírgula (o link usa o primeiro). Em modo de desenvolvimento, sem essa variável, é `http://localhost:5174`, o endereço do frontend local.

## Documentação

### Ferramentas

- [Node.js](https://nodejs.org/pt-br) 22 ou superior
- [Express](https://expressjs.com/pt-br/)
- [TypeScript](https://www.typescriptlang.org/)
- [dotenv](https://github.com/motdotla/dotenv)
- [tsx](https://tsx.is/)
- [Swagger](https://swagger.io/)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit)
- [cors](https://github.com/expressjs/cors)

### Swagger (API)

Disponível **somente em modo de desenvolvimento**: adicione `MODO_DESENVOLVIMENTO=true` ao `.env` do seu computador, rode `npm run dev` e abra o endereço mostrado no terminal com `/api-docs` no final.

> Nunca defina `MODO_DESENVOLVIMENTO` no servidor. Sem ela, a documentação fica desligada.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Executa o projeto em modo de desenvolvimento |
| `npm run build` | Compila o TypeScript para `dist/` |
| `npm start` | Executa a versão compilada |
| `npm run typecheck` | Verifica os tipos sem compilar |

## Rotas

| Método | Rota | Resposta |
|---|---|---|
| GET | `/health` | `{ "status": "ok" }` |
| POST | `/login` | Faz login e devolve o token |
| POST | `/login/demo` | Entra na conta de demonstração (Admin), se `ADMIN_DEMO` estiver ligado |
| POST | `/cadastro` | Cadastro aberto, sempre como Atendente (até 5 tentativas a cada 15 minutos) |
| POST | `/senha/esqueci` | Gera o link de redefinição no terminal (só em desenvolvimento) |
| POST | `/senha/redefinir` | Define a nova senha com o código do link |
| GET | `/usuarios/me` | Mostra o usuário logado |
| PUT | `/usuarios/senha` | Troca a própria senha |
| GET | `/usuarios` | Lista os usuários (só Admin) |
| POST | `/usuarios` | Cria um usuário (só Admin) |
| PUT | `/usuarios/:id` | Atualiza um usuário (só Admin) |
| DELETE | `/usuarios/:id` | Apaga um usuário (só Admin) |
| GET | `/destinos` | Lista todos os destinos |
| GET | `/destinos/:id` | Busca um destino pelo ID |
| POST | `/destinos` | Cria um destino |
| PUT | `/destinos/:id` | Atualiza um destino |
| DELETE | `/destinos/:id` | Apaga um destino |

### Login e usuários

1. Faça `POST /login` com o e-mail e a senha de um usuário, ou `POST /login/demo` para entrar como Admin de demonstração.
2. Envie o token no cabeçalho `Authorization: Bearer <token>`. No Swagger, cole o token no botão **Authorize**.

Os perfis são `1` (Admin) e `2` (Atendente). O token vale por 1 dia, e o login aceita até 5 tentativas erradas a cada 15 minutos.

A conta de demonstração não pode ser excluída e não muda nome, e-mail nem senha.

### Acesso de demonstração (proposital)

Este é um projeto de portfólio. O botão "Entrar como Admin (demonstração)" do frontend existe para que qualquer pessoa conheça a área administrativa sem pedir senha. Em um sistema real isso não deve existir. Os cuidados tomados:

- O acesso vem desligado e só é ligado por `ADMIN_DEMO=true` (ou em modo de desenvolvimento).
- Não há senha no código do site: a API entrega o token de uma conta separada.
- A conta de demonstração não pode ser excluída nem alterada.
- No servidor publicado, os e-mails dos outros usuários aparecem escondidos (`ma***@exemplo.com`). Em modo de desenvolvimento aparecem completos.

No servidor publicado, o único Admin é o de demonstração, que só existe com `ADMIN_DEMO=true`. O `/cadastro` cria apenas Atendentes e, sem essa variável, a API começa sem nenhum usuário.

O visitante ainda pode criar, editar e excluir as outras contas. Os dados ficam na memória e somem quando o servidor reinicia.

#### Usuários de demonstração

Com `ADMIN_DEMO` ou em modo de desenvolvimento, existe o **Visitante Demo** (Admin), que entra só pelo botão de demonstração. Em modo de desenvolvimento, com `ADMIN_SENHA` definida, são criados também:

| Nome | E-mail | Perfil |
|---|---|---|
| Ana Souza | `ana.souza@agencia.exemplo` | Atendente |
| Bruno Lima | `bruno.lima@agencia.exemplo` | Atendente |

O [frontend](https://github.com/denneraladim/agencia-turismo-frontend) usa a API para o login e os usuários.

> Os usuários ficam só na memória. Ao reiniciar o servidor, as alterações se perdem e só os usuários iniciais são recriados.

As rotas de destinos exigem login.

### Esqueci a senha

Com `MODO_DESENVOLVIMENTO=true`, o pedido escreve no terminal um link de redefinição, de uso único e válido por 30 minutos. Não há envio de e-mail: em um site real, o link iria por e-mail. O endereço do site no link é `http://localhost:5174`; para outro, defina `FRONTEND_URL`.

### Destinos

Campos de um destino: `nome` e `pais` (obrigatórios), `descricao` (opcional) e `ativo` (padrão `true`).

      { "nome": "Gramado", "pais": "Brasil" }

> Os destinos ficam só na memória e são apagados quando o servidor reinicia.

## Estrutura

```
src/
├── config/        # configurações da aplicação
├── controllers/   # recebem as requisições e devolvem as respostas
├── database/      # conexão e arquivos do banco de dados
├── middlewares/   # funções executadas entre a requisição e a resposta
├── routes/        # definição das rotas
├── services/      # regras de negócio
├── types/         # tipos do TypeScript
├── app.ts         # configuração do Express, middlewares e rotas
└── server.ts      # carrega o .env e inicia o servidor
```

## Próximos passos

- [x] CRUD de destinos
- [x] Login e usuários
- [ ] CRUD de clientes, pacotes e reservas
- [ ] Banco de dados
- [ ] Validação e tratamento de erros
- [x] Proteger as rotas de destinos com login

## Hospedagem

### Render

A API roda no Render: https://agencia-turismo-api-utdu.onrender.com/health

O site fica na Vercel: https://agencia-turismo-frontend.vercel.app

- As variáveis de ambiente de produção (veja [Variáveis de Ambiente](#variáveis-de-ambiente)) são configuradas no painel do Render, nunca no código.
- No Render são usadas `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_DEMO` e `NODE_VERSION` (`22`). Não defina `MODO_DESENVOLVIMENTO`.
- Build: `npm install --include=dev && npm run build`. Início: `npm run start`.
- No plano gratuito o servidor dorme quando fica sem uso, então o primeiro acesso pode demorar um pouco.

## Licença

[MIT](LICENSE)


# Projeto em Andamento
