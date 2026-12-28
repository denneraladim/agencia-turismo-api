import bcrypt from 'bcryptjs';
import { describe, expect, it, vi } from 'vitest';
import { UsuarioController } from '../../src/controllers/usuariosController';
import * as banco from '../../src/database/usuarios';
import { pedido, resposta, usuario } from './falsos';

vi.mock('../../src/database/usuarios', async (original) => ({
  ...(await original<typeof import('../../src/database/usuarios')>()),
  alterarUsuario: vi.fn(),
  buscarDemo: vi.fn(),
  buscarPorEmail: vi.fn(),
  buscarPorId: vi.fn(),
  excluirUsuario: vi.fn(),
  inserirComTeto: vi.fn(),
  inserirUsuario: vi.fn(),
  listarUsuarios: vi.fn(),
  trocarSenha: vi.fn(),
}));

const controller = new UsuarioController();
const admin = { sub: 1, role: 1 };

describe('listar usuários', () => {
  it('esconde o e-mail dos outros e nunca devolve a senha', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');
    vi.mocked(banco.buscarDemo).mockResolvedValue(usuario({ id: 1, demo: true }));
    vi.mocked(banco.listarUsuarios).mockResolvedValue([usuario()]);
    const res = resposta();

    await controller.listar(pedido({ user: admin }), res);

    expect(res.json).toHaveBeenCalledWith([
      { id: 2, nome: 'Ana Souza', email: 'an***@agencia.exemplo', role: 2, protegido: false },
    ]);
  });
});

describe('cadastro aberto', () => {
  it('cria sempre um Atendente visitante, mesmo que o corpo peça Admin', async () => {
    vi.mocked(banco.inserirUsuario).mockResolvedValue(usuario({ visitante: true }));
    const res = resposta();

    await controller.cadastrar(
      pedido({ body: { nome: 'Nova', email: 'NOVA@teste.exemplo', senha: '12345678', role: 1 } }),
      res,
    );

    expect(banco.inserirUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'nova@teste.exemplo', role: 2, visitante: true }),
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe('criar usuário', () => {
  const novo = { nome: 'Nova', email: 'nova@teste.exemplo', senha: '12345678', role: 2 };

  it.each([
    ['e-mail inválido', { email: 'nova' }],
    ['senha curta', { senha: '123' }],
    ['perfil desconhecido', { role: 3 }],
  ])('recusa %s', async (_caso, mudanca) => {
    const res = resposta();

    await controller.criar(pedido({ body: { ...novo, ...mudanca } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(banco.inserirUsuario).not.toHaveBeenCalled();
  });

  it('avisa quando o teto de contas é atingido', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');
    vi.mocked(banco.inserirComTeto).mockResolvedValue('cheio');
    const res = resposta();

    await controller.criar(pedido({ body: novo, user: admin }), res);

    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('atualizar e excluir', () => {
  it('não altera um usuário protegido', async () => {
    vi.mocked(banco.buscarPorId).mockResolvedValue(usuario({ demo: true }));
    const res = resposta();

    await controller.atualizar(pedido({ params: { id: '2' }, body: { nome: 'Outro' }, user: admin }), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(banco.alterarUsuario).not.toHaveBeenCalled();
  });

  it('não deixa o Admin excluir a própria conta', async () => {
    const res = resposta();

    await controller.deletar(pedido({ params: { id: '1' }, user: admin }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(banco.excluirUsuario).not.toHaveBeenCalled();
  });
});

describe('trocar senha', () => {
  const trocar = async (senhaAtual: string) => {
    vi.mocked(banco.buscarPorId).mockResolvedValue(usuario({ senha: bcrypt.hashSync('12345678', 4) }));
    const res = resposta();
    await controller.atualizarSenha(pedido({ body: { senhaAtual, novaSenha: 'nova-senha' }, user: { sub: 2 } }), res);
    return res;
  };

  it('grava o hash da nova senha', async () => {
    await trocar('12345678');

    expect(banco.trocarSenha).toHaveBeenCalledWith(2, expect.not.stringMatching('nova-senha'));
  });

  it('recusa a senha atual errada', async () => {
    const res = await trocar('errada123');

    expect(res.status).toHaveBeenCalledWith(400);
    expect(banco.trocarSenha).not.toHaveBeenCalled();
  });
});
