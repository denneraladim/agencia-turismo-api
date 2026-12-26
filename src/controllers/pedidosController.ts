import type { Request, Response } from 'express';
import { inserirPedido, pedidos, type Pedido } from '../database/pedidos';

const textoValido = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= 100;
const telefoneValido = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 20 && /^[\d\s()+-]+$/.test(v) && v.replace(/\D/g, '').length >= 8;

// Qualquer visitante vira Admin na demonstração publicada, então lá o telefone
// aparece escondido. Em desenvolvimento aparece completo.
const publico = (pedido: Pedido) =>
  process.env.MODO_DESENVOLVIMENTO === 'true'
    ? pedido
    : { ...pedido, telefone: `•••••-${pedido.telefone.replace(/\D/g, '').slice(-4)}` };

export class PedidosController {
  // Aberto a qualquer visitante: responde só com a confirmação.
  public async criar(req: Request, res: Response): Promise<Response> {
    const { nome, telefone, destino } = req.body ?? {};

    if (!textoValido(nome) || !textoValido(destino)) {
      return res.status(400).json({ error: 'Nome e destino são obrigatórios.' });
    }
    if (!telefoneValido(telefone)) {
      return res.status(400).json({ error: 'Informe um telefone válido.' });
    }

    inserirPedido({ nome: nome.trim(), telefone: telefone.trim(), destino: destino.trim() });
    return res.status(201).json({ message: 'Pedido recebido.' });
  }

  // Os mais novos primeiro.
  public async listar(_req: Request, res: Response): Promise<Response> {
    return res.json(pedidos.map(publico).reverse());
  }

  public async atender(req: Request, res: Response): Promise<Response> {
    const pedido = pedidos.find((p) => p.id === Number(req.params.id));
    if (!pedido) {
      return res.status(404).json({ error: 'Pedido não encontrado.' });
    }

    pedido.atendido = true;
    return res.json(publico(pedido));
  }
}
