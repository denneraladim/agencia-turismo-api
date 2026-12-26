import type { Pedido } from '../generated/prisma/client';
import { prisma } from './conexao';

export type { Pedido };

const LIMITE = 50;

// Os mais novos primeiro.
export const listarPedidos = () => prisma.pedido.findMany({ orderBy: { id: 'desc' } });

export async function inserirPedido(
  { nome, telefone, destino }: Pick<Pedido, 'nome' | 'telefone' | 'destino'>,
  atendido = false,
) {
  await prisma.pedido.create({ data: { nome, telefone, destino, atendido } });

  // descarta os mais antigos
  const [excedente] = await prisma.pedido.findMany({
    orderBy: { id: 'desc' },
    skip: LIMITE,
    take: 1,
    select: { id: true },
  });
  if (excedente) await prisma.pedido.deleteMany({ where: { id: { lte: excedente.id } } });
}

export async function marcarAtendido(id: number) {
  const [pedido] = await prisma.pedido.updateManyAndReturn({ where: { id }, data: { atendido: true } });
  return pedido;
}

export async function excluirPedido(id: number) {
  const { count } = await prisma.pedido.deleteMany({ where: { id } });
  return count > 0;
}

// Exemplos para a lista não começar vazia na demonstração.
export async function semearPedidos() {
  if (process.env.ADMIN_DEMO !== 'true' && process.env.MODO_DESENVOLVIMENTO !== 'true') return;
  if (await prisma.pedido.findFirst({ select: { id: true } })) return;

  await inserirPedido({ nome: 'João Exemplo', telefone: '(21) 90000-5678', destino: 'Ouro Preto' }, true);
  await inserirPedido({ nome: 'Maria Exemplo', telefone: '(31) 90000-1234', destino: 'Gramado' });
}
