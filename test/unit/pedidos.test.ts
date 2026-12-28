import { describe, expect, it, vi } from 'vitest';
import { PedidosController } from '../../src/controllers/pedidosController';
import { excluirPedido, inserirPedido, listarPedidos, marcarAtendido } from '../../src/database/pedidos';
import { pedido, resposta } from './falsos';

vi.mock('../../src/database/pedidos', () => ({
  excluirPedido: vi.fn(),
  inserirPedido: vi.fn(),
  listarPedidos: vi.fn(),
  marcarAtendido: vi.fn(),
}));

const controller = new PedidosController();
const registro = { id: 1, nome: 'Ana', telefone: '(11) 98765-4321', destino: 'Gramado', data: new Date(), atendido: false };

const criar = async (body: unknown) => {
  const res = resposta();
  await controller.criar(pedido({ body }), res);
  return res;
};

describe('criar pedido', () => {
  it('grava sem os espaços das pontas', async () => {
    const res = await criar({ nome: ' Ana ', telefone: ' 11 98765-4321 ', destino: ' Gramado ' });

    expect(inserirPedido).toHaveBeenCalledWith({ nome: 'Ana', telefone: '11 98765-4321', destino: 'Gramado' });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it.each([
    { telefone: '11987654321', destino: 'Gramado' },
    { nome: 'Ana', telefone: '123', destino: 'Gramado' },
    { nome: 'Ana', telefone: 'ligue 11987654321', destino: 'Gramado' },
  ])('recusa %o', async (body) => {
    const res = await criar(body);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(inserirPedido).not.toHaveBeenCalled();
  });
});

describe('listar pedidos', () => {
  it('esconde o telefone no site publicado', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');
    vi.mocked(listarPedidos).mockResolvedValue([registro]);
    const res = resposta();

    await controller.listar(pedido(), res);

    expect(res.json).toHaveBeenCalledWith([{ ...registro, telefone: '•••••-4321', excluivel: false }]);
  });

  it('mostra o telefone em desenvolvimento', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'true');
    vi.mocked(listarPedidos).mockResolvedValue([registro]);
    const res = resposta();

    await controller.listar(pedido(), res);

    expect(res.json).toHaveBeenCalledWith([{ ...registro, excluivel: true }]);
  });
});

describe('atender e excluir', () => {
  it('responde 404 para um pedido que não existe', async () => {
    vi.mocked(marcarAtendido).mockResolvedValue(undefined as never);
    vi.mocked(excluirPedido).mockResolvedValue(false);
    const atendido = resposta();
    const excluido = resposta();

    await controller.atender(pedido({ params: { id: '9' } }), atendido);
    await controller.excluir(pedido({ params: { id: '9' } }), excluido);

    expect(atendido.status).toHaveBeenCalledWith(404);
    expect(excluido.status).toHaveBeenCalledWith(404);
  });
});
