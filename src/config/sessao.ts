import type { CookieOptions } from 'express';

export const COOKIE_SESSAO = 'token';

export const opcoesCookie = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.MODO_DESENVOLVIMENTO !== 'true',
  sameSite: 'strict',
  path: '/',
});
