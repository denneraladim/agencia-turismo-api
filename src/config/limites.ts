import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';

const veioDaVercel = (req: Request) => {
  const esperado = Buffer.from(process.env.ORIGIN_SECRET ?? '');
  const recebido = Buffer.from(req.get('x-origin-secret') ?? '');
  return esperado.length > 0 && recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
};

const ipValido = (valor: string | undefined) => {
  const ip = valor?.trim() ?? '';
  return isIP(ip) ? ip : undefined;
};

export const porVisitante = (req: Request) => {
  const daVercel = veioDaVercel(req) ? ipValido(req.get('x-vercel-forwarded-for')) : undefined;
  return ipKeyGenerator(daVercel ?? ipValido(req.get('cf-connecting-ip')) ?? req.ip ?? '');
};
