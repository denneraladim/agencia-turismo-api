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
  preco: number; // em reais
  dias: number;
  passeios: string[];
}

export type DestinoFormData = Omit<Destino, 'id'>;

// descricao vazia no banco é NULL: fica de fora da resposta.
const semNulo = ({ descricao, ...destino }: Registro): Destino =>
  descricao == null ? destino : { ...destino, descricao };

export const listarDestinos = async () =>
  (await prisma.destino.findMany({ orderBy: { id: 'asc' } })).map(semNulo);

export async function buscarDestino(id: number) {
  const destino = await prisma.destino.findUnique({ where: { id } });
  return destino ? semNulo(destino) : undefined;
}

export const inserirDestino = async (data: DestinoFormData) => semNulo(await prisma.destino.create({ data }));

// Campo não informado (undefined) mantém o valor atual.
export async function alterarDestino(id: number, dados: Partial<DestinoFormData>) {
  // só os campos conhecidos vão para o banco
  const { nome, pais, descricao, ativo, cidade, uf, preco, dias, passeios } = dados;
  const [destino] = await prisma.destino.updateManyAndReturn({
    where: { id },
    data: { nome, pais, descricao, ativo, cidade, uf, preco, dias, passeios },
  });
  // sem nenhum campo, o banco não devolve linha: busca o registro como está
  if (!destino) return buscarDestino(id);
  return semNulo(destino);
}

export async function excluirDestino(id: number) {
  const { count } = await prisma.destino.deleteMany({ where: { id } });
  return count > 0;
}

// O site mostra o que está no banco: com a tabela vazia, entram os destinos iniciais.
export async function semearDestinos() {
  if (await prisma.destino.findFirst({ select: { id: true } })) return;
  await prisma.destino.createMany({ data: destinosExemplo });
}
