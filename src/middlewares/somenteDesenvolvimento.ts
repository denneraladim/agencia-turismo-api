import type { Request, Response, NextFunction } from 'express';

// O site público mostra estes dados e qualquer visitante consegue um login,
// então no servidor publicado ninguém altera.
export function somenteDesenvolvimento(_req: Request, res: Response, next: NextFunction) {
  if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
    return res.status(403).json({ error: 'Neste site de demonstração, os destinos são somente para leitura.' });
  }
  next();
}
