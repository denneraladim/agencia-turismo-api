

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
- `ADMIN_EMAIL`: e-mail do primeiro usuário Admin.
- `ADMIN_SENHA`: senha do primeiro usuário Admin.
- `CORS_ORIGEM`: endereço do site que pode chamar a API (mais de um: separe por vírgula). Em modo de desenvolvimento, sem essa variável, é liberado `http://localhost:5174`, o endereço do frontend local.

Com `MODO_DESENVOLVIMENTO=true`, a API também cria os usuários de demonstração do frontend (Ana Souza e Bruno Lima, atendentes), com a mesma senha do Admin.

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
| POST | `/cadastro` | Cadastro aberto, sempre como Atendente (até 5 tentativas a cada 15 minutos) |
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

1. Faça `POST /login` com o e-mail e a senha do `.env`.
2. Envie o token no cabeçalho `Authorization: Bearer <token>`. No Swagger, cole o token no botão **Authorize**.

Os perfis são `1` (Admin) e `2` (Atendente). O token vale por 1 dia, e o login aceita até 5 tentativas erradas a cada 15 minutos.

#### Usuários de demonstração

São os mesmos do frontend. Para o Admin ficar igual, use `ADMIN_EMAIL=admin@agencia.exemplo` no `.env`.

| Nome | E-mail | Perfil |
|---|---|---|
| Administrador Demo | o `ADMIN_EMAIL` do `.env` | Admin |
| Ana Souza | `ana.souza@agencia.exemplo` | Atendente |
| Bruno Lima | `bruno.lima@agencia.exemplo` | Atendente |

Os três começam com a senha definida em `ADMIN_SENHA`. O [frontend](https://github.com/denneraladim/agencia-turismo-frontend) usa a API para o login e os usuários.

> Os usuários ficam só na memória. Ao reiniciar o servidor, as alterações se perdem e só os usuários iniciais são recriados: o Admin do `.env` e, em modo de desenvolvimento, Ana e Bruno.

As rotas de destinos exigem login.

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

## Licença

[MIT](LICENSE)


# Projeto em Andamento
