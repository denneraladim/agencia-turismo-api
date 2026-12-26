import { prisma } from './conexao';
import { semearDestinos } from './destinos';
import { semearPedidos } from './pedidos';
import { semearUsuarios } from './usuarios';

const TABELAS = [
  `CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    role SMALLINT NOT NULL CHECK (role IN (1, 2)),
    token_version INTEGER NOT NULL DEFAULT 0,
    redefinicao_hash TEXT,
    redefinicao_expira TIMESTAMPTZ,
    demo BOOLEAN NOT NULL DEFAULT FALSE,
    visitante BOOLEAN NOT NULL DEFAULT FALSE
  )`,
  `CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL,
    destino TEXT NOT NULL,
    data TIMESTAMPTZ NOT NULL DEFAULT now(),
    atendido BOOLEAN NOT NULL DEFAULT FALSE
  )`,
  `CREATE TABLE IF NOT EXISTS destinos (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    pais TEXT NOT NULL,
    descricao TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE
  )`,
  // campos que o site mostra; ADD COLUMN também atualiza bancos que já existiam
  `ALTER TABLE destinos
    ALTER COLUMN pais SET DEFAULT 'Brasil',
    ADD COLUMN IF NOT EXISTS cidade TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS uf TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS preco INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS dias INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS passeios TEXT[] NOT NULL DEFAULT '{}'`,
];

// Cria o que faltar e repõe os dados de exemplo. Pode rodar a cada início.
export async function prepararBanco() {
  for (const tabela of TABELAS) {
    await prisma.$executeRawUnsafe(tabela);
  }
  await semearDestinos();
  await semearUsuarios();
  await semearPedidos();
}
