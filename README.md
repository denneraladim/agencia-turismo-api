

# Agência de Turismo API (Node)

API back-end para gerenciamento de agência de turismo, feita com Node.js, TypeScript e Express.

> Projeto em fase inicial: há a rota de verificação `/health` e o CRUD de destinos, ainda sem banco de dados.

## Como rodar este projeto?

      git clone https://github.com/denneraladim/agencia-turismo-api.git

## Criação do projeto

      npm init -y

## Bibliotecas

      npm i express
      npm i dotenv
      npm i --save-dev typescript tsx @types/node@22
      npm i --save-dev @types/express

## Acesse a pasta do seu projeto no seu terminal

      cd agencia-turismo-api
      npm install

## Inicie a aplicação

      npm run dev

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (ele não vai para o GitHub). Nunca publique os valores.

## Documentação

### Ferramentas

- [Node.js](https://nodejs.org/pt-br) 22 ou superior
- [Express](https://expressjs.com/pt-br/)
- [TypeScript](https://www.typescriptlang.org/)
- [dotenv](https://github.com/motdotla/dotenv)
- [tsx](https://tsx.is/)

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
| GET | `/destinos` | Lista todos os destinos |
| GET | `/destinos/:id` | Busca um destino pelo ID |
| POST | `/destinos` | Cria um destino |
| PUT | `/destinos/:id` | Atualiza um destino |
| DELETE | `/destinos/:id` | Apaga um destino |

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
- [ ] CRUD de clientes, pacotes e reservas
- [ ] Banco de dados
- [ ] Validação e tratamento de erros
- [ ] Autenticação

## Licença

[MIT](LICENSE)


# Projeto em Andamento
