import { Pool, type QueryResultRow } from 'pg';

const endereco = process.env.DATABASE_URL;
if (!endereco) {
  throw new Error('Defina DATABASE_URL com o endereço de conexão do PostgreSQL.');
}

// verify-full é o que o pg já faz com "require"; escrito assim, ele não mostra aviso.
export const pool = new Pool({
  connectionString: endereco.replace('sslmode=require', 'sslmode=verify-full'),
});

// O banco grátis suspende quando fica parado e derruba as conexões abertas.
// Sem este tratamento, isso encerraria a API.
pool.on('error', (erro) => console.error('Conexão com o banco encerrada:', erro.message));

export async function consultar<T extends QueryResultRow>(sql: string, valores: unknown[] = []) {
  const { rows } = await pool.query<T>(sql, valores);
  return rows;
}

// Os ids são inteiros de 32 bits; fora disso o banco responderia com erro.
export const idValido = (id: number) => Number.isInteger(id) && id > 0 && id <= 2147483647;
