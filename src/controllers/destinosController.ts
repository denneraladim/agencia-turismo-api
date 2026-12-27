

import type { Request, Response } from 'express';
import { idValido } from '../database/conexao';
import {
  alterarDestino,
  buscarDestino,
  excluirDestino,
  inserirDestino,
  listarDestinos,
  type DestinoFormData,
} from '../database/destinos';

function validarDestino(d: Partial<DestinoFormData>): string | null {
  const texto = (v: unknown, max: number, obrigatorio = false) =>
    typeof v === 'string' && v.length <= max && (!obrigatorio || v.trim().length > 0);

  if (d.nome !== undefined && !texto(d.nome, 255, true)) return 'Nome do destino inválido.';
  if (d.pais !== undefined && !texto(d.pais, 100, true)) return 'País inválido.';
  if (d.descricao !== undefined && !texto(d.descricao, 1000)) return 'Descrição inválida.';
  if (d.ativo !== undefined && typeof d.ativo !== 'boolean') return 'Campo "ativo" inválido.';
  if (d.cidade !== undefined && !texto(d.cidade, 100, true)) return 'Cidade inválida.';
  if (d.uf !== undefined && !(typeof d.uf === 'string' && /^[A-Z]{2}$/.test(d.uf))) return 'UF inválida.';

  const inteiro = (v: unknown, min: number, max: number) =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
  if (d.preco !== undefined && !inteiro(d.preco, 0, 1000000)) return 'Preço inválido.';
  if (d.dias !== undefined && !inteiro(d.dias, 1, 60)) return 'Duração inválida.';

  const { passeios } = d;
  if (
    passeios !== undefined &&
    !(Array.isArray(passeios) && passeios.length <= 20 && passeios.every((p) => texto(p, 200, true)))
  ) {
    return 'Lista de passeios inválida.';
  }
  return null;
}

// o nome vira o endereço da página de detalhes, então não pode repetir
const nomeEmUso = async (nome: string, ignorarId?: number) => {
  const chave = (v: string) =>
    v.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (await listarDestinos()).some((d) => d.id !== ignorarId && chave(d.nome) === chave(nome));
};

const NOME_REPETIDO = 'Já existe um destino com este nome.';

export class DestinosController {
  public permissoes(_req: Request, res: Response): Response {
    return res.json({ editavel: process.env.MODO_DESENVOLVIMENTO === 'true' });
  }

  public async listar(_req: Request, res: Response): Promise<Response> {
    return res.json(await listarDestinos());
  }

  public async buscarPorId(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);

    if (!idValido(id)) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    const destino = await buscarDestino(id);
    if (!destino) {
      return res.status(404).json({ error: 'Destino não encontrado.' });
    }

    return res.json(destino);
  }

  public async criar(req: Request, res: Response): Promise<Response> {
    const data: DestinoFormData = req.body ?? {};

    const { nome, cidade, uf, preco, dias } = data;
    if (!nome || !cidade || !uf || preco === undefined || dias === undefined) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando.' });
    }

    const erroValidacao = validarDestino(data);
    if (erroValidacao) {
      return res.status(400).json({ error: erroValidacao });
    }

    if (await nomeEmUso(nome)) {
      return res.status(400).json({ error: NOME_REPETIDO });
    }

    const destino = await inserirDestino({
      nome,
      cidade,
      uf,
      preco,
      dias,
      pais: data.pais ?? 'Brasil',
      descricao: data.descricao,
      ativo: data.ativo ?? true,
      passeios: data.passeios ?? [],
    });

    return res.status(201).json(destino);
  }

  public async atualizar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);
    const data: Partial<DestinoFormData> = req.body ?? {};

    if (!idValido(id)) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    if (req.body === undefined || req.body === null || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Corpo da requisição ausente ou inválido.' });
    }

    const erroValidacao = validarDestino(data);
    if (erroValidacao) {
      return res.status(400).json({ error: erroValidacao });
    }

    if (data.nome !== undefined && (await nomeEmUso(data.nome, id))) {
      return res.status(400).json({ error: NOME_REPETIDO });
    }

    // Só os campos conhecidos vão para o banco, então o corpo não troca o id.
    const destino = await alterarDestino(id, data);
    if (!destino) {
      return res.status(404).json({ error: 'Destino não encontrado.' });
    }

    return res.json(destino);
  }

  public async deletar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);

    if (!idValido(id)) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    if (!(await excluirDestino(id))) {
      return res.status(404).json({ error: 'Destino não encontrado.' });
    }
    return res.status(204).send();
  }
}
