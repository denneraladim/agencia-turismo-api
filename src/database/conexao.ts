import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const endereco = process.env.DATABASE_URL;
if (!endereco) {
  throw new Error('Defina DATABASE_URL com o endereço de conexão do PostgreSQL.');
}


const avisar = (erro: Error) => console.error('Conexão com o banco encerrada:', erro.message);

export const prisma = new PrismaClient({
  adapter: new PrismaPg(


    {
      connectionString: endereco.replace('sslmode=require', 'sslmode=verify-full'),
      connectionTimeoutMillis: 15_000,
      query_timeout: 15_000,
    },
    { onPoolError: avisar, onConnectionError: avisar },
  ),
});


export const idValido = (id: number) => Number.isInteger(id) && id > 0 && id <= 2147483647;
