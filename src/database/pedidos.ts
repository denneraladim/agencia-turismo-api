import type { Pedido } from '../generated/prisma/client';
import { prisma } from './conexao';

export type { Pedido };

const LIMITE = 50;

// Os mais novos primeiro.
export const listarPedidos = () => prisma.pedido.findMany({ orderBy: { id: 'desc' } });

export async function inserirPedido({ nome, telefone, destino }: Pick<Pedido, 'nome' | 'telefone' | 'destino'>) {
  await prisma.pedido.create({ data: { nome, telefone, destino } });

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
