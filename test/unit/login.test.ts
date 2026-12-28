import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { login, loginDemo, logout } from '../../src/controllers/LoginController';
import { buscarDemo, buscarPorEmail } from '../../src/database/usuarios';
import { pedido, resposta, usuario } from './falsos';

vi.mock('../../src/database/usuarios', () => ({ buscarDemo: vi.fn(), buscarPorEmail: vi.fn() }));

const conta = usuario({ senha: bcrypt.hashSync('12345678', 4) });

const entrar = async (body: unknown) => {
  const res = resposta();
  await login(pedido({ body }), res);
  return res;
};

describe('login', () => {
  it('cria o cookie e não devolve o token nem a senha', async () => {
    vi.mocked(buscarPorEmail).mockResolvedValue(conta);

    const res = await entrar({ email: ' ANA.Souza@agencia.exemplo ', senha: '12345678' });

    expect(buscarPorEmail).toHaveBeenCalledWith('ana.souza@agencia.exemplo');
    expect(res.json).toHaveBeenCalledWith({ user: { id: 2, nome: conta.nome, email: conta.email, role: 2 } });
    const [nome, token, opcoes] = res.cookie.mock.calls[0];
    expect(nome).toBe('token');
    expect(jwt.verify(token, 'segredo-de-teste')).toMatchObject({ sub: '2', ver: 0 });
    expect(opcoes).toMatchObject({ httpOnly: true });
  });

  it('recusa a senha errada', async () => {
    vi.mocked(buscarPorEmail).mockResolvedValue(conta);

    const res = await entrar({ email: conta.email, senha: 'errada123' });

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.cookie).not.toHaveBeenCalled();
  });

  it.each([{}, { email: 'a@b.com' }, { email: ['a@b.com'], senha: '12345678' }])('recusa o corpo %o', async (body) => {
    const res = await entrar(body);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(buscarPorEmail).not.toHaveBeenCalled();
  });
});

describe('loginDemo', () => {
  it('avisa quando a demonstração está desligada', async () => {
    vi.mocked(buscarDemo).mockResolvedValue(undefined);
    const res = resposta();

    await loginDemo(pedido(), res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});

describe('logout', () => {
  it('apaga o cookie', () => {
    const res = resposta();

    logout(pedido(), res);

    expect(res.clearCookie).toHaveBeenCalledWith('token', expect.anything());
    expect(res.status).toHaveBeenCalledWith(204);
  });
});
