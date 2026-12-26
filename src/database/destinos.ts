import { consultar } from './conexao';

export interface Destino {
  id: number;
  nome: string;
  pais: string;
  descricao?: string;
  ativo: boolean;
}

export type DestinoFormData = Omit<Destino, 'id'>;

// descricao vazia no banco é NULL: fica de fora da resposta.
const semNulo = ({ descricao, ...destino }: Destino): Destino =>
  descricao == null ? destino : { ...destino, descricao };

export const listarDestinos = async () =>
  (await consultar<Destino>('SELECT * FROM destinos ORDER BY id')).map(semNulo);

export async function buscarDestino(id: number) {
  const [destino] = await consultar<Destino>('SELECT * FROM destinos WHERE id = $1', [id]);
  return destino && semNulo(destino);
}

export async function inserirDestino({ nome, pais, descricao, ativo }: DestinoFormData) {
  const [destino] = await consultar<Destino>(
    'INSERT INTO destinos (nome, pais, descricao, ativo) VALUES ($1, $2, $3, $4) RETURNING *',
    [nome, pais, descricao ?? null, ativo],
  );
  return semNulo(destino!);
}

// Campo não informado mantém o valor atual.
export async function alterarDestino(id: number, { nome, pais, descricao, ativo }: Partial<DestinoFormData>) {
  const [destino] = await consultar<Destino>(
    `UPDATE destinos SET nome = COALESCE($2, nome), pais = COALESCE($3, pais),
       descricao = COALESCE($4, descricao), ativo = COALESCE($5, ativo)
     WHERE id = $1 RETURNING *`,
    [id, nome ?? null, pais ?? null, descricao ?? null, ativo ?? null],
  );
  return destino && semNulo(destino);
}

export async function excluirDestino(id: number) {
  const excluidos = await consultar('DELETE FROM destinos WHERE id = $1 RETURNING id', [id]);
  return excluidos.length > 0;
}
