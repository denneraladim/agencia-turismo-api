import type { Request, Response } from 'express';
import { vi } from 'vitest';

export const pedido = (dados: Record<string, unknown> = {}) =>
  ({ body: {}, params: {}, cookies: {}, ...dados }) as unknown as Request;

export const resposta = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    send: vi.fn(),
    end: vi.fn(),
    cookie: vi.fn(),
    clearCookie: vi.fn(),
  };
  for (const metodo of Object.values(res)) metodo.mockReturnValue(res);
  return res as typeof res & Response;
};

export const usuario = (dados: Record<string, unknown> = {}) => ({
  id: 2,
  nome: 'Ana Souza',
  email: 'ana.souza@agencia.exemplo',
  senha: 'hash',
  role: 2,
  tokenVersion: 0,
  demo: false,
  visitante: false,
  ...dados,
});
