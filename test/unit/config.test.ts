import type { Request } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { porVisitante } from '../../src/config/limites';
import { opcoesCookie } from '../../src/config/sessao';
import { idValido } from '../../src/database/conexao';

const com = (cabecalhos: Record<string, string>, ip = '10.0.0.1') =>
  ({ ip, get: (nome: string) => cabecalhos[nome] }) as unknown as Request;

describe('porVisitante', () => {
  it('aceita o IP enviado pela Vercel com o segredo certo', () => {
    vi.stubEnv('ORIGIN_SECRET', 'segredo');
    const req = com({ 'x-origin-secret': 'segredo', 'x-vercel-forwarded-for': '203.0.113.7' });

    expect(porVisitante(req)).toBe('203.0.113.7');
  });

  it('ignora o IP da Vercel quando o segredo não confere', () => {
    vi.stubEnv('ORIGIN_SECRET', 'segredo');
    const req = com({
      'x-origin-secret': 'errado!',
      'x-vercel-forwarded-for': '203.0.113.7',
      'cf-connecting-ip': '198.51.100.4',
    });

    expect(porVisitante(req)).toBe('198.51.100.4');
  });

  it('usa o IP da conexão quando o cabeçalho não é um IP', () => {
    expect(porVisitante(com({ 'cf-connecting-ip': 'qualquer coisa' }))).toBe('10.0.0.1');
  });
});

describe('opcoesCookie', () => {
  it('protege o cookie no site publicado', () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'false');

    expect(opcoesCookie()).toEqual({ httpOnly: true, secure: true, sameSite: 'strict', path: '/' });
  });

  it('permite HTTP em desenvolvimento', () => {
    vi.stubEnv('MODO_DESENVOLVIMENTO', 'true');

    expect(opcoesCookie().secure).toBe(false);
  });
});

describe('idValido', () => {
  it.each([1, 2147483647])('aceita %s', (id) => expect(idValido(id)).toBe(true));
  it.each([0, -1, 1.5, NaN, 2147483648])('recusa %s', (id) => expect(idValido(id)).toBe(false));
});
