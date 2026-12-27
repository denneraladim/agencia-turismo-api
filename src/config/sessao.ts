import type { CookieOptions } from 'express';

export const COOKIE_SESSAO = 'token';

// httpOnly: o JavaScript da página não consegue ler o token.
// sameSite: outro site não consegue enviar pedidos com o cookie (proteção contra CSRF).
// Sem prazo, o cookie é apagado ao fechar o navegador; o token vale no máximo 1 dia.
export const opcoesCookie = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.MODO_DESENVOLVIMENTO !== 'true',
  sameSite: 'strict',
  path: '/',
});
