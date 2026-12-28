// Regras de contas no site publicado, com o banco simulado em memória.
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

process.env.DATABASE_URL = 'postgresql://teste:teste@127.0.0.1:1/teste';
process.env.JWT_SECRET = 'segredo-de-teste';
process.env.ADMIN_DEMO = 'true';
// 'false' em vez de apagar: o .env carregado pelo servidor não sobrescreve.
process.env.MODO_DESENVOLVIMENTO = 'false';

const tabela: any[] = [];
let ultimoId = 0;
const bate = (u: any, filtro: any = {}) => Object.entries(filtro).every(([k, v]) => u[k] === v);
const aplica = (u: any, dados: any) => {
  for (const [k, v] of Object.entries<any>(dados)) u[k] = v?.increment ? u[k] + v.increment : v;
  return u;
};
const usuarioSimulado = {
  findMany: async ({ where }: any = {}) => tabela.filter((u) => bate(u, where)),
  findUnique: async ({ where }: any) => tabela.find((u) => bate(u, where)) ?? null,
  findFirst: async ({ where }: any) => tabela.find((u) => bate(u, where)) ?? null,
  createManyAndReturn: async ({ data }: any) =>
    data
      .filter((d: any) => !tabela.some((u) => u.email === d.email))
      .map((d: any) => {
        const u = { id: ++ultimoId, tokenVersion: 0, demo: false, visitante: false, ...d };
        tabela.push(u);
        return u;
      }),
  updateMany: async ({ where, data }: any) => tabela.filter((u) => bate(u, where)).forEach((u) => aplica(u, data)),
  updateManyAndReturn: async ({ where, data }: any) => tabela.filter((u) => bate(u, where)).map((u) => aplica(u, data)),
  deleteMany: async () => ({ count: 0 }),
  count: async ({ where }: any = {}) => tabela.filter((u) => bate(u, where)).length,
};

const novo = { nome: 'Nova Pessoa', email: 'nova@teste.exemplo', senha: '12345678' };
let servidor: Server;
let endereco: string;
let cookie = '';

const chamar = async (metodo: string, caminho: string, corpo?: unknown) => {
  const resposta = await fetch(endereco + caminho, {
    method: metodo,
    headers: { cookie, 'content-type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: resposta.status, dados: (await resposta.json().catch(() => null)) as any, resposta };
};

before(async () => {
  // importados aqui para lerem as variáveis definidas acima
  const { prisma } = require('../src/database/conexao');
  Object.defineProperty(prisma, 'usuario', { value: usuarioSimulado, configurable: true });
  const tx = { usuario: usuarioSimulado, $executeRaw: async () => 0 };
  Object.defineProperty(prisma, '$transaction', { value: (fn: any) => fn(tx), configurable: true });

  // um Admin que não é o da demonstração, já existente no banco
  tabela.push({ id: ++ultimoId, nome: 'Outro Admin', email: 'outro@teste.exemplo', senha: 'x', role: 1, tokenVersion: 0, demo: false, visitante: false });
  await require('../src/database/usuarios').semearUsuarios();

  servidor = require('../src/server').default.listen(0);
  endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  const { resposta } = await chamar('POST', '/login/demo');
  cookie = resposta.headers.get('set-cookie')!.split(';')[0];
});

after(() => {
  servidor.close();
});

test('rebaixa o Admin que não é o da demonstração e encerra as sessões dele', () => {
  assert.equal(tabela[0].role, 2);
  assert.equal(tabela[0].tokenVersion, 1);
  assert.equal(tabela.find((u) => u.demo).role, 1);
});

test('as respostas da API não podem ser guardadas em cache', async () => {
  const { status, resposta } = await chamar('GET', '/usuarios');
  assert.equal(status, 200);
  assert.equal(resposta.headers.get('cache-control'), 'no-store');
});

test('não cria outro Admin', async () => {
  assert.equal((await chamar('POST', '/usuarios', { ...novo, role: 1 })).status, 403);
});

test('cria e edita Atendente, mas não promove a Admin', async () => {
  const criado = await chamar('POST', '/usuarios', { ...novo, role: 2 });
  assert.equal(criado.status, 201);
  assert.equal((await chamar('PUT', `/usuarios/${criado.dados.id}`, { nome: 'Outro Nome', role: 2 })).status, 200);
  assert.equal((await chamar('PUT', `/usuarios/${criado.dados.id}`, { role: 1 })).status, 403);
});

test('limita a 20 as contas criadas pela demonstração', async () => {
  const faltam = 20 - tabela.filter((u) => !u.demo && !u.visitante).length;
  for (let i = 0; i < faltam; i++) {
    assert.equal((await chamar('POST', '/usuarios', { ...novo, email: `conta${i}@teste.exemplo` })).status, 201);
  }
  assert.equal((await chamar('POST', '/usuarios', { ...novo, email: 'sobra@teste.exemplo' })).status, 403);
});

test('o cadastro aberto continua criando só Atendente', async () => {
  const { status } = await chamar('POST', '/cadastro', { ...novo, email: 'visitante@teste.exemplo', role: 1 });
  assert.equal(status, 201);
  assert.equal(tabela.at(-1).role, 2);
});
