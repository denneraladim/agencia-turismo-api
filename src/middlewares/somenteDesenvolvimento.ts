import type { Request, Response, NextFunction } from 'express';

export function somenteDesenvolvimento(_req: Request, res: Response, next: NextFunction) {
  if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
    return res.status(403).json({ error: 'Neste site de demonstração, esta ação está desativada.' });
  }
  next();
}
