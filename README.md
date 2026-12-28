

# Agência de Turismo API (Node)

API back-end para gerenciamento de agência de turismo, feita com Node.js, TypeScript e Express.

🔗 Site que usa esta API: https://agencia-turismo-frontend.vercel.app/

> Projeto com dados fictícios: login, cadastro, usuários, pedidos de orçamento e CRUD de destinos, com os dados em um banco PostgreSQL (Neon).

## Documentação

### Ferramentas

- [Node.js](https://nodejs.org/pt-br) 22.12 ou superior
- [Express](https://expressjs.com/pt-br/)
- [PostgreSQL](https://www.postgresql.org/)
- [Neon](https://neon.com/docs) (hospedagem do PostgreSQL)
- [Prisma](https://www.prisma.io/docs) 7
- [TypeScript](https://www.typescriptlang.org/)
- [dotenv](https://github.com/motdotla/dotenv)
- [tsx](https://tsx.is/)
- [Swagger](https://swagger.io/)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit)
- [cors](https://github.com/expressjs/cors)

## Como rodar este projeto

É preciso ter o [Node.js](https://nodejs.org/pt-br) 22.12 ou superior.

```bash
git clone https://github.com/denneraladim/agencia-turismo-api.git
cd agencia-turismo-api
npm install
```

### Arquivo `.env`

Crie o arquivo `.env` na raiz do projeto, como no exemplo em [Variáveis de Ambiente](#variáveis-de-ambiente). Ele guarda as senhas e não vai para o GitHub.

### Iniciar a aplicação

As tabelas são criadas sozinhas quando a API inicia. O `npm install` também gera o Prisma Client. Depois inicie a aplicação:

```bash
npm run dev
```

## Bibliotecas

Já vêm com o `npm install`. Estes foram os comandos usados para instalar cada uma:

      npm i express
      npm i dotenv
      npm i --save-dev typescript tsx @types/node@22
      npm i --save-dev @types/express
      npm i swagger-ui-express swagger-jsdoc
      npm i --save-dev @types/swagger-ui-express @types/swagger-jsdoc
      npm i bcryptjs jsonwebtoken express-rate-limit
      npm i --save-dev @types/jsonwebtoken
      npm i cookie-parser
      npm i --save-dev @types/cookie-parser
      npm i cors
      npm i --save-dev @types/cors
      npm i @prisma/client@7 @prisma/adapter-pg@7
      npm i --save-dev prisma@7

## Variáveis de Ambiente

No computador, ficam no `.env` (ele não vai para o GitHub). Nunca publique os valores. Exemplo, com valores inventados:

```env
MODO_DESENVOLVIMENTO=true
JWT_SECRET=troque-por-um-texto-longo-e-aleatorio
ADMIN_SENHA=escolha-uma-senha
DATABASE_URL=postgresql://usuario:senha@servidor/banco?sslmode=require
```

O banco precisa ser PostgreSQL. No Neon, o endereço está no botão **Connect** do projeto.

- `MODO_DESENVOLVIMENTO`: `true` só no seu computador. Liga o Swagger, o link de redefinição de senha no terminal, o acesso de demonstração, e mostra os e-mails completos. Nesse modo a API aceita conexões da rede: use só em uma rede de confiança. Nunca defina no servidor.
- `PORT`: porta da API (padrão `3001`). O Render define a dele sozinho.
- `DATABASE_URL`: endereço de conexão do PostgreSQL. Contém a senha do banco.
- `JWT_SECRET`: texto longo e aleatório, usado para assinar o token do login.
- `ORIGIN_SECRET`: texto longo e aleatório, igual no Render e na Vercel. Com ele, a API confia no IP do visitante informado pela Vercel. No computador não precisa definir.
- `ADMIN_SENHA`: senha inicial de Ana e Bruno em modo de desenvolvimento. No servidor publicado não é usada.
- `ADMIN_DEMO`: `true` liga o acesso de demonstração (`POST /login/demo`), em que **qualquer visitante vira Admin, sem senha**. Já vem ligado em modo de desenvolvimento.
- `FRONTEND_URL`: endereço do site. O site publicado chama a API pelo próprio endereço (`/api`), e a variável é usada para liberar chamadas diretas vindas dele e para montar o link de redefinição de senha. No Render, use `https://agencia-turismo-frontend.vercel.app`; no computador, não precisa definir.

## Banco de dados e Prisma

As consultas usam o [Prisma](https://www.prisma.io/) 7, com o adaptador do PostgreSQL. São três tabelas:

| Tabela | O que guarda |
|---|---|
| `usuarios` | Contas de acesso, com a senha guardada como hash |
| `pedidos` | Pedidos de orçamento enviados pelo site |
| `destinos` | Catálogo mostrado na página de destinos do site |

- [prisma/schema.prisma](prisma/schema.prisma) descreve as tabelas para o Prisma Client.
- [src/database/esquema.ts](src/database/esquema.ts) cria e atualiza as tabelas quando a API inicia. O projeto não usa as migrações do Prisma: **ao mudar uma tabela, altere os dois arquivos**.
- [prisma.config.ts](prisma.config.ts) lê a `DATABASE_URL`.
- O client é gerado em `src/generated/`, que não vai para o GitHub. Depois de mudar o schema, rode `npm run db:generate`.

## Swagger (API)

Disponível **somente em modo de desenvolvimento**: adicione `MODO_DESENVOLVIMENTO=true` ao `.env` do seu computador, rode `npm run dev` e abra o endereço mostrado no terminal com `/api-docs` no final.

> Nunca defina `MODO_DESENVOLVIMENTO` no servidor. Sem ela, a documentação fica desligada.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Executa o projeto em modo de desenvolvimento |
| `npm run build` | Compila o TypeScript para `dist/` |
| `npm start` | Executa a versão compilada |
| `npm run typecheck` | Verifica os tipos sem compilar |
| `npm test` | Roda os testes, com o banco simulado, e repete a cada alteração |
| `npm test -- --run` | Roda os testes uma única vez |
| `npm run db:generate` | Gera o Prisma Client a partir de `prisma/schema.prisma` |
| `npm run db:studio` | Abre o Prisma Studio para ver os dados do banco |

## Testes

Os testes usam o [Vitest](https://vitest.dev), o mesmo do frontend. O banco é simulado, então não precisam de PostgreSQL nem de `.env`.

```bash
npm test
```

### Testes unitários

Ficam em [test/unit](test/unit) e testam cada parte isolada, chamando a função direto, sem subir a API.

| Arquivo | O que confere |
|---|---|
| `login.test.ts` | login, acesso de demonstração e logout |
| `usuarios.test.ts` | listagem, cadastro, criação, edição, exclusão e troca de senha |
| `senha.test.ts` | recuperação e redefinição de senha |
| `destinos.test.ts` | validações e operações de destinos |
| `pedidos.test.ts` | criação, listagem e telefone escondido |
| `middlewares.test.ts` | autenticação, perfis e bloqueio no site publicado |
| `config.test.ts` | IP do visitante, cookie de sessão e validação de ID |

### Testes de integração

Ficam em [test/integracao](test/integracao). Sobem a API e fazem requisições HTTP, passando por rotas, middlewares e controllers juntos. Conferem as regras de contas do site publicado:

- um Admin que não é o da demonstração é rebaixado, e as sessões dele são encerradas
- ninguém cria outro Admin nem promove um Atendente
- a demonstração cria no máximo 20 contas
- o cadastro aberto cria só Atendente
- as respostas da API não ficam guardadas em cache

O GitHub roda a checagem de tipos, os testes e o build a cada push no `main` e em cada pull request ([ci.yml](.github/workflows/ci.yml)).

## Rotas

| Método | Rota | Resposta |
|---|---|---|
| GET | `/health` | `{ "status": "ok" }` |
| POST | `/login` | Faz login e cria o cookie da sessão |
| POST | `/login/demo` | Entra na conta de demonstração (Admin), se `ADMIN_DEMO` estiver ligado (até 30 vezes a cada 15 minutos) |
| POST | `/logout` | Apaga o cookie da sessão |
| POST | `/cadastro` | Cadastro aberto, sempre como Atendente (até 5 tentativas a cada 15 minutos) |
| POST | `/senha/esqueci` | Gera o link de redefinição no terminal (só em desenvolvimento) |
| POST | `/senha/redefinir` | Define a nova senha com o código do link (até 5 tentativas a cada 15 minutos) |
| GET | `/usuarios/me` | Mostra o usuário logado |
| PUT | `/usuarios/senha` | Troca a própria senha (até 5 tentativas a cada 15 minutos; a conta de demonstração não pode) |
| GET | `/usuarios` | Lista os usuários (só Admin) |
| POST | `/usuarios` | Cria um usuário (só Admin; até 30 tentativas a cada 15 minutos) |
| PUT | `/usuarios/:id` | Atualiza um usuário (só Admin) |
| DELETE | `/usuarios/:id` | Apaga um usuário (só Admin) |
| GET | `/destinos` | Lista todos os destinos, sem login |
| GET | `/destinos/permissoes` | Diz se os destinos podem ser alterados neste servidor (só Admin) |
| GET | `/destinos/:id` | Busca um destino pelo ID, sem login |
| POST | `/destinos` | Cria um destino (só Admin e em desenvolvimento) |
| PUT | `/destinos/:id` | Atualiza um destino (só Admin e em desenvolvimento) |
| DELETE | `/destinos/:id` | Apaga um destino (só Admin e em desenvolvimento) |
| POST | `/pedidos` | Envia um pedido de orçamento, sem login (até 5 a cada 15 minutos) |
| GET | `/pedidos` | Lista os pedidos recebidos (só Admin) |
| PUT | `/pedidos/:id/atendido` | Marca um pedido como atendido (só Admin) |
| DELETE | `/pedidos/:id` | Exclui um pedido (só Admin e em desenvolvimento) |

### Login e usuários

1. Faça `POST /login` com o e-mail e a senha de um usuário, ou `POST /login/demo` para entrar como Admin de demonstração.
2. A API devolve o token em um cookie `httpOnly` (`Secure` no servidor e `SameSite=Strict`), que o navegador envia sozinho nas próximas chamadas, inclusive no Swagger. O token não vai no corpo da resposta, e o JavaScript da página não consegue lê-lo.
3. Para sair, faça `POST /logout`.

Os perfis são `1` (Admin) e `2` (Atendente). O token vale por 1 dia, e o login aceita até 5 tentativas erradas por visitante, e 10 por e-mail, a cada 15 minutos. Atrás da Vercel, o visitante é identificado pelo cabeçalho `x-vercel-forwarded-for`, aceito só quando a requisição traz o `ORIGIN_SECRET`; nos outros casos, pelo `cf-connecting-ip` do Render.

A conta de demonstração não pode ser excluída e não muda nome, e-mail nem senha. No servidor publicado, as contas criadas em `/cadastro` também não podem ser editadas nem excluídas pelo Admin; só a própria pessoa troca a senha.

O Atendente não acessa os pedidos nem a lista de usuários: consulta os próprios dados e troca a própria senha.

### Acesso de demonstração (proposital)

Este é um projeto de portfólio. O botão "Entrar como Admin (demonstração)" do frontend existe para que qualquer pessoa conheça a área administrativa sem pedir senha. Em um sistema real isso não deve existir. Os cuidados tomados:

- O acesso vem desligado e só é ligado por `ADMIN_DEMO=true` (ou em modo de desenvolvimento).
- Não há senha no código do site: a API abre a sessão de uma conta separada.
- A conta de demonstração não pode ser excluída nem alterada.
- No servidor publicado, as contas criadas por visitantes em `/cadastro` são protegidas: um visitante não mexe na conta de outro.
- No servidor publicado, os e-mails dos outros usuários aparecem escondidos (`ma***@exemplo.com`). Em modo de desenvolvimento aparecem completos.

No servidor publicado, o único Admin é o de demonstração, que só existe com `ADMIN_DEMO=true`. O `/cadastro` cria apenas Atendentes e, sem essa variável, a API começa sem nenhum usuário.

O visitante ainda pode criar, editar e excluir as demais contas: os usuários de exemplo e os criados pelo próprio Admin. No servidor publicado, essas contas são sempre de Atendente (ninguém cria nem promove um Admin), há no máximo 20 delas, e a API rebaixa ao iniciar qualquer outro Admin que exista com a demonstração ligada. Os dados ficam no banco e continuam depois que o servidor reinicia. São guardadas só as 20 contas de visitantes mais recentes.

#### Usuários de demonstração

Com `ADMIN_DEMO` ou em modo de desenvolvimento, existe o **Visitante Demo** (Admin), que entra só pelo botão de demonstração. Também são criados os usuários de exemplo abaixo. Em modo de desenvolvimento eles precisam de `ADMIN_SENHA` definida, que passa a ser a senha deles; no servidor publicado, ninguém conhece a senha:

| Nome | E-mail | Perfil |
|---|---|---|
| Ana Souza | `ana.souza@agencia.exemplo` | Atendente |
| Bruno Lima | `bruno.lima@agencia.exemplo` | Atendente |

O [frontend](https://github.com/denneraladim/agencia-turismo-frontend) usa a API para o login, os usuários, os pedidos e os destinos.

> Os usuários ficam no banco. Ao iniciar, a API só recria os usuários de demonstração que estiverem faltando.
>
> Use um banco (ou um *branch* do Neon) no computador e outro no servidor publicado, para os testes não aparecerem no site.

### Esqueci a senha

Funciona só no computador, com `MODO_DESENVOLVIMENTO=true`. Como o projeto não envia e-mail, o link para criar a nova senha aparece no terminal da API:

1. No site, clique em "Esqueceu a senha?" e informe o e-mail.
2. Copie o link que apareceu no terminal da API.
3. Cole na barra de endereços do navegador e crie a nova senha.

O link vale por 30 minutos e só pode ser usado uma vez. Ele aponta para `http://localhost:5174`, ou para o primeiro endereço de `FRONTEND_URL`, se ela estiver definida. Em um site real, o link iria por e-mail.

### Pedidos de orçamento

Qualquer visitante envia `nome`, `telefone` e `destino`. A lista é só para o Admin. No servidor publicado, mostra só os 4 últimos dígitos do telefone; em modo de desenvolvimento, o número completo. Como qualquer pessoa pode entrar como Admin de demonstração, o nome enviado por um visitante fica visível para outros: use dados inventados.

Ficam guardados os 50 pedidos mais recentes, no banco. Só o Admin exclui, e apenas em modo de desenvolvimento (no servidor publicado qualquer visitante vira Admin). A lista começa vazia: a API não cria pedidos de exemplo.

### Destinos

A página de destinos do site lê esta tabela, então a leitura é pública. Criar, editar e apagar exige perfil Admin **e** `MODO_DESENVOLVIMENTO=true`: no servidor publicado os destinos são somente para leitura, porque qualquer visitante vira Admin. O nome não pode repetir, pois vira o endereço da página de detalhes.

Campos de um destino: `nome`, `cidade`, `uf`, `preco` (inteiro, em reais) e `dias` são obrigatórios. `pais` (padrão `Brasil`), `descricao`, `passeios` (lista de textos) e `ativo` (padrão `true`) são opcionais. Destinos com `ativo: false` não aparecem no site.

      { "nome": "Gramado", "cidade": "Gramado", "uf": "RS", "preco": 110, "dias": 4 }

Com a tabela vazia, a API cadastra os destinos iniciais de [destinosExemplo.ts](src/database/destinosExemplo.ts) ao iniciar. A foto de cada destino fica no frontend, ligada pelo nome.

## Estrutura

```
prisma/
└── schema.prisma  # modelos do Prisma
prisma.config.ts   # configuração do Prisma
src/
├── config/        # configurações da aplicação
├── controllers/   # recebem as requisições e devolvem as respostas
├── database/      # conexão, tabelas e consultas ao PostgreSQL
├── generated/     # Prisma Client, gerado automaticamente (fora do Git)
├── middlewares/   # funções executadas entre a requisição e a resposta
├── routes/        # definição das rotas
├── types/         # tipos do TypeScript
└── server.ts      # configura o Express, prepara o banco e inicia o servidor
```

## Hospedagem

### Render

A API roda no Render: https://agencia-turismo-api-utdu.onrender.com/health

O site fica na Vercel: https://agencia-turismo-frontend.vercel.app

- As variáveis de ambiente de produção (veja [Variáveis de Ambiente](#variáveis-de-ambiente)) são configuradas no painel do Render, nunca no código.
- No Render são usadas `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_DEMO`, `ORIGIN_SECRET` e `NODE_VERSION` (`22`). Não defina `MODO_DESENVOLVIMENTO`.
- Build: `npm install --include=dev && npm run build`. Início: `npm run start`.
- No plano gratuito o servidor dorme quando fica sem uso, então o primeiro acesso pode demorar um pouco.

## Licença

[MIT](LICENSE)
