import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { esqueciSenha, redefinirSenha } from '../../src/controllers/senhaController';
import { buscarPorEmail, buscarPorRedefinicao, guardarRedefinicao, trocarSenha } from '../../src/database/usuarios';
import { pedido, resposta, usuario } from './falsos';

vi.mock('../../src/database/usuarios', () => ({
  buscarPorEmail: vi.fn(),
  buscarPorRedefinicao: vi.fn(),
  guardarRedefinicao: vi.fn(),
  trocarSenha: vi.fn(),
}));

const sha256 = (texto: string) => createHash('sha256').update(texto).digest('hex');

describe('esqueciSenha', () => {
  it('fica indisponível no site publicado', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');
    const res = resposta();

    await esqueciSenha(pedido({ body: { email: 'a@b.com' } }), res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('guarda só o hash do código mostrado no terminal', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'true');
    vi.mocked(buscarPorEmail).mockResolvedValue(usuario());
    const terminal = vi.spyOn(console, 'log').mockImplementation(() => {});

    await esqueciSenha(pedido({ body: { email: 'ana.souza@agencia.exemplo' } }), resposta());

    const codigo = String(terminal.mock.calls[0][0]).split('#')[1];
    expect(guardarRedefinicao).toHaveBeenCalledWith(2, sha256(codigo), expect.any(Date));
  });

  it('responde do mesmo jeito para um e-mail sem conta', async () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'true');
    vi.mocked(buscarPorEmail).mockResolvedValue(undefined);
    const res = resposta();

    await esqueciSenha(pedido({ body: { email: 'ninguem@agencia.exemplo' } }), res);

    expect(guardarRedefinicao).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: expect.stringContaining('Se o e-mail estiver cadastrado') });
  });
});

describe('redefinirSenha', () => {
  it('recusa senha curta', async () => {
    const res = resposta();

    await redefinirSenha(pedido({ body: { codigo: 'abc', novaSenha: '123' } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(trocarSenha).not.toHaveBeenCalled();
  });

  it('recusa um link inválido ou expirado', async () => {
    vi.mocked(buscarPorRedefinicao).mockResolvedValue(undefined);
    const res = resposta();

    await redefinirSenha(pedido({ body: { codigo: 'abc', novaSenha: '12345678' } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(trocarSenha).not.toHaveBeenCalled();
  });

  it('troca a senha com um código válido', async () => {
    vi.mocked(buscarPorRedefinicao).mockResolvedValue(usuario());

    await redefinirSenha(pedido({ body: { codigo: 'abc', novaSenha: '12345678' } }), resposta());

    expect(buscarPorRedefinicao).toHaveBeenCalledWith(sha256('abc'));
    expect(trocarSenha).toHaveBeenCalledWith(2, expect.not.stringMatching('12345678'));
  });
});
