# agencia-turismo-api

API para gerenciamento de agência de turismo, com Node.js, Express e TypeScript.

> Projeto em fase inicial: por enquanto há apenas a rota de verificação `/health`.

## Tecnologias

- [Node.js](https://nodejs.org/)
- [Express 5](https://expressjs.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [dotenv](https://github.com/motdotla/dotenv)
- [tsx](https://tsx.is/)

## Pré-requisitos

- Node.js 22 ou superior
- npm

## Instalação

```bash
git clone https://github.com/denneraladim/agencia-turismo-api.git
cd agencia-turismo-api
npm install
```

Crie um arquivo `.env` na raiz do projeto:

```
PORT=3000
```

## Como executar

Em desenvolvimento (reinicia a cada alteração):

```bash
npm run dev
```

Em produção:

```bash
npm run build
npm start
```

A API fica disponível em `http://localhost:3000`.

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

## Estrutura

```
src/
├── app.ts      # configuração do Express, middlewares e rotas
└── server.ts   # carrega o .env e inicia o servidor
```

## Próximos passos

- [ ] CRUD de destinos
- [ ] CRUD de clientes, pacotes e reservas
- [ ] Banco de dados
- [ ] Validação e tratamento de erros
- [ ] Autenticação

## Licença

[MIT](LICENSE)
