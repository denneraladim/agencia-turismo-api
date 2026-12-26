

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
  return null;
}

export class DestinosController {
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

    if (!data.nome || !data.pais) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando.' });
    }

    const erroValidacao = validarDestino(data);
    if (erroValidacao) {
      return res.status(400).json({ error: erroValidacao });
    }

    const destino = await inserirDestino({
      nome: data.nome,
      pais: data.pais,
      descricao: data.descricao,
      ativo: data.ativo ?? true,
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
