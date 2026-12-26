import { consultar } from './conexao';

export interface Pedido {
  id: number;
  nome: string;
  telefone: string;
  destino: string;
  data: Date;
  atendido: boolean;
}

const LIMITE = 50;

// Os mais novos primeiro.
export const listarPedidos = () => consultar<Pedido>('SELECT * FROM pedidos ORDER BY id DESC');

export async function inserirPedido(
  { nome, telefone, destino }: Pick<Pedido, 'nome' | 'telefone' | 'destino'>,
  atendido = false,
) {
  await consultar('INSERT INTO pedidos (nome, telefone, destino, atendido) VALUES ($1, $2, $3, $4)', [
    nome,
    telefone,
    destino,
    atendido,
  ]);
  // descarta os mais antigos
  await consultar('DELETE FROM pedidos WHERE id NOT IN (SELECT id FROM pedidos ORDER BY id DESC LIMIT $1)', [
    LIMITE,
  ]);
}

export async function marcarAtendido(id: number) {
  const [pedido] = await consultar<Pedido>('UPDATE pedidos SET atendido = TRUE WHERE id = $1 RETURNING *', [id]);
  return pedido;
}

// Exemplos para a lista não começar vazia na demonstração.
export async function semearPedidos() {
  if (process.env.ADMIN_DEMO !== 'true' && process.env.MODO_DESENVOLVIMENTO !== 'true') return;
  if ((await consultar('SELECT 1 FROM pedidos LIMIT 1')).length > 0) return;

  await inserirPedido({ nome: 'João Exemplo', telefone: '(21) 90000-5678', destino: 'Ouro Preto' }, true);
  await inserirPedido({ nome: 'Maria Exemplo', telefone: '(31) 90000-1234', destino: 'Gramado' });
}
