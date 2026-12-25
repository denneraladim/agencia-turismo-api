import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { usuarios } from '../database/usuarios';

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token ausente' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Configuração de autenticação ausente' });
  }

  let payload: JwtPayload;
  try {
    payload = jwt.verify(header.slice(7), secret, { algorithms: ['HS256'] }) as JwtPayload;
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado' });
  }

  const usuario = usuarios.find((u) => u.id === Number(payload.sub));
  if (!usuario || usuario.tokenVersion !== payload.ver) {
    return res.status(401).json({ message: 'Sessão encerrada. Faça login novamente.' });
  }

  req.user = { sub: usuario.id, role: usuario.role };
  next();
}
