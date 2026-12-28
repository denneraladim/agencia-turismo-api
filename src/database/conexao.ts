

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const endereco = process.env.DATABASE_URL;
if (!endereco) {
  throw new Error('Defina DATABASE_URL com o endereço de conexão do PostgreSQL.');
}

// O banco grátis suspende quando fica parado e derruba as conexões abertas.
// O adaptador trata isso sem encerrar a API; aqui só registramos no terminal.

const avisar = (erro: Error) => console.error('Conexão com o banco encerrada:', erro.message);

export const prisma = new PrismaClient({
  adapter: new PrismaPg(

    // verify-full é o que o pg já faz com "require"; escrito assim, ele não mostra aviso.

    {
      connectionString: endereco.replace('sslmode=require', 'sslmode=verify-full'),
      // Sem limite, um banco que não responde deixa a requisição esperando para sempre.
      // 15 s dá folga para o banco grátis acordar.
      connectionTimeoutMillis: 15_000,
      query_timeout: 15_000,
    },
    { onPoolError: avisar, onConnectionError: avisar },
  ),
});

// Os ids são inteiros de 32 bits; fora disso o banco responderia com erro.

export const idValido = (id: number) => Number.isInteger(id) && id > 0 && id <= 2147483647;
