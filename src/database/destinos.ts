import type { Destino as Registro } from '../generated/prisma/client';
import { prisma } from './conexao';
import { destinosExemplo } from './destinosExemplo';

export interface Destino {
  id: number;
  nome: string;
  pais: string;
  descricao?: string;
  ativo: boolean;
  cidade: string;
  uf: string;
  preco: number;
  dias: number;
  passeios: string[];
}

export type DestinoFormData = Omit<Destino, 'id'>;

const semNulo = ({ descricao, ...destino }: Registro): Destino =>
  descricao == null ? destino : { ...destino, descricao };

export const listarDestinos = async () =>
  (await prisma.destino.findMany({ orderBy: { id: 'asc' } })).map(semNulo);

export async function buscarDestino(id: number) {
  const destino = await prisma.destino.findUnique({ where: { id } });
  return destino ? semNulo(destino) : undefined;
}

export const inserirDestino = async (data: DestinoFormData) => semNulo(await prisma.destino.create({ data }));

export async function alterarDestino(id: number, dados: Partial<DestinoFormData>) {
  const { nome, pais, descricao, ativo, cidade, uf, preco, dias, passeios } = dados;
  const [destino] = await prisma.destino.updateManyAndReturn({
    where: { id },
    data: { nome, pais, descricao, ativo, cidade, uf, preco, dias, passeios },
  });
  if (!destino) return buscarDestino(id);
  return semNulo(destino);
}

export async function excluirDestino(id: number) {
  const { count } = await prisma.destino.deleteMany({ where: { id } });
  return count > 0;
}

export async function semearDestinos() {
  if (await prisma.destino.findFirst({ select: { id: true } })) return;
  await prisma.destino.createMany({ data: destinosExemplo });
}
