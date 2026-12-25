import type { Request, Response, NextFunction } from 'express';
import { Role } from '../config/roles';

export function authorize(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ message: 'Sem permissão' });
    }
    next();
  };
}
