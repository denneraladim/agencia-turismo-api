

import type { Request, Response } from 'express';

export interface Destino {
  id: number;
  nome: string;
  pais: string;
  descricao?: string;
  ativo: boolean;
}

export type DestinoFormData = Omit<Destino, 'id'>;

// Dados em memória até o banco de dados ser conectado.

const destinos: Destino[] = [];
let proximoId = 1;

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
    return res.json(destinos);
  }

  public async buscarPorId(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    const destino = destinos.find((d) => d.id === id);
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

    const destino: Destino = {
      id: proximoId++,
      nome: data.nome,
      pais: data.pais,
      descricao: data.descricao,
      ativo: data.ativo ?? true,
    };
    destinos.push(destino);

    return res.status(201).json(destino);
  }

  public async atualizar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);
    const data: Partial<DestinoFormData> = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    if (req.body === undefined || req.body === null || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Corpo da requisição ausente ou inválido.' });
    }

    const erroValidacao = validarDestino(data);
    if (erroValidacao) {
      return res.status(400).json({ error: erroValidacao });
    }

    const destino = destinos.find((d) => d.id === id);
    if (!destino) {
      return res.status(404).json({ error: 'Destino não encontrado.' });
    }

    // Copia só os campos conhecidos, para o corpo não sobrescrever o id.
    
    destino.nome = data.nome ?? destino.nome;
    destino.pais = data.pais ?? destino.pais;
    destino.descricao = data.descricao ?? destino.descricao;
    destino.ativo = data.ativo ?? destino.ativo;

    return res.json(destino);
  }

  public async deletar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    const indice = destinos.findIndex((d) => d.id === id);
    if (indice === -1) {
      return res.status(404).json({ error: 'Destino não encontrado.' });
    }

    destinos.splice(indice, 1);
    return res.status(204).send();
  }
}
