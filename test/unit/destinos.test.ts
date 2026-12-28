import { describe, expect, it, vi } from 'vitest';
import { DestinosController } from '../../src/controllers/destinosController';
import { alterarDestino, excluirDestino, inserirDestino, listarDestinos } from '../../src/database/destinos';
import { pedido, resposta } from './falsos';

vi.mock('../../src/database/destinos', () => ({
  alterarDestino: vi.fn(),
  buscarDestino: vi.fn(),
  excluirDestino: vi.fn(),
  inserirDestino: vi.fn(),
  listarDestinos: vi.fn(),
}));

const controller = new DestinosController();
const novo = { nome: 'Gramado', cidade: 'Gramado', uf: 'RS', preco: 1500, dias: 4 };
const gravado = { id: 1, ...novo, nome: 'São Luís', pais: 'Brasil', ativo: true, passeios: [] };

const criar = async (body: unknown) => {
  vi.mocked(listarDestinos).mockResolvedValue([gravado]);
  const res = resposta();
  await controller.criar(pedido({ body }), res);
  return res;
};

describe('criar destino', () => {
  it('completa os campos opcionais', async () => {
    const res = await criar(novo);

    expect(inserirDestino).toHaveBeenCalledWith({
      ...novo,
      pais: 'Brasil',
      descricao: undefined,
      ativo: true,
      passeios: [],
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it.each([
    ['sem cidade', { cidade: undefined }],
    ['UF em minúsculas', { uf: 'rs' }],
    ['preço negativo', { preco: -1 }],
    ['duração acima de 60 dias', { dias: 61 }],
    ['passeio vazio', { passeios: [' '] }],
    ['nome que gera o mesmo endereço', { nome: 'sao luis' }],
  ])('recusa %s', async (_caso, mudanca) => {
    const res = await criar({ ...novo, ...mudanca });

    expect(res.status).toHaveBeenCalledWith(400);
    expect(inserirDestino).not.toHaveBeenCalled();
  });
});

describe('atualizar destino', () => {
  it('permite salvar o próprio nome', async () => {
    vi.mocked(listarDestinos).mockResolvedValue([gravado]);
    vi.mocked(alterarDestino).mockResolvedValue(gravado);
    const res = resposta();

    await controller.atualizar(pedido({ params: { id: '1' }, body: { nome: gravado.nome } }), res);

    expect(res.json).toHaveBeenCalledWith(gravado);
  });

  it('recusa um ID inválido', async () => {
    const res = resposta();

    await controller.atualizar(pedido({ params: { id: 'abc' } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(alterarDestino).not.toHaveBeenCalled();
  });
});

describe('excluir destino', () => {
  it.each([
    [true, 204],
    [false, 404],
  ])('quando o banco responde %s, devolve %i', async (excluiu, status) => {
    vi.mocked(excluirDestino).mockResolvedValue(excluiu);
    const res = resposta();

    await controller.deletar(pedido({ params: { id: '1' } }), res);

    expect(res.status).toHaveBeenCalledWith(status);
  });
});
