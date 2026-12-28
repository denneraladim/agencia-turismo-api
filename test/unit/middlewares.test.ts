import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { authenticate } from '../../src/middlewares/authenticate';
import { authorize } from '../../src/middlewares/authorize';
import { somenteDesenvolvimento } from '../../src/middlewares/somenteDesenvolvimento';
import { buscarPorId } from '../../src/database/usuarios';
import { pedido, resposta, usuario } from './falsos';

vi.mock('../../src/database/usuarios', () => ({ buscarPorId: vi.fn() }));

const token = (ver = 0, secret = 'segredo-de-teste') => jwt.sign({ sub: '2', ver }, secret);

const autenticar = async (cookies: Record<string, string>) => {
  const req = pedido({ cookies });
  const res = resposta();
  const next = vi.fn();
  await authenticate(req, res, next);
  return { req, res, next };
};

describe('authenticate', () => {
  it('libera um token válido e identifica o usuário', async () => {
    vi.mocked(buscarPorId).mockResolvedValue(usuario());

    const { req, next } = await autenticar({ token: token() });

    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ sub: 2, role: 2 });
  });

  it('recusa quando não há token', async () => {
    const { res, next } = await autenticar({});

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('recusa um token assinado com outro segredo', async () => {
    const { res } = await autenticar({ token: token(0, 'outro') });

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('recusa a sessão encerrada por troca de senha', async () => {
    vi.mocked(buscarPorId).mockResolvedValue(usuario({ tokenVersion: 1 }));

    const { res, next } = await autenticar({ token: token(0) });

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('authorize', () => {
  it('libera o perfil permitido', () => {
    const next = vi.fn();

    authorize(1)(pedido({ user: { sub: 1, role: 1 } }), resposta(), next);

    expect(next).toHaveBeenCalledOnce();
  });

  it('recusa os outros perfis', () => {
    const res = resposta();

    authorize(1)(pedido({ user: { sub: 2, role: 2 } }), res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('somenteDesenvolvimento', () => {
  it('bloqueia no site publicado', () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');
    const res = resposta();

    somenteDesenvolvimento(pedido(), res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('libera em desenvolvimento', () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'true');
    const next = vi.fn();

    somenteDesenvolvimento(pedido(), resposta(), next);

    expect(next).toHaveBeenCalledOnce();
  });
});
