import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { COOKIE_SESSAO } from '../config/sessao';
import { buscarPorId } from '../database/usuarios';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_SESSAO];

  if (!token) {
    return res.status(401).json({ message: 'Token ausente' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Configuração de autenticação ausente' });
  }

  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ['HS256'] }) as JwtPayload;
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado' });
  }

  const usuario = await buscarPorId(Number(payload.sub));
  if (!usuario || usuario.tokenVersion !== payload.ver) {
    return res.status(401).json({ message: 'Sessão encerrada. Faça login novamente.' });
  }

  req.user = { sub: usuario.id, role: usuario.role };
  next();
}
