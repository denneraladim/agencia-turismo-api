import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';

// Só a Vercel conhece o ORIGIN_SECRET, que ela envia ao repassar /api para o Render.
const veioDaVercel = (req: Request) => {
  const esperado = Buffer.from(process.env.ORIGIN_SECRET ?? '');
  const recebido = Buffer.from(req.get('x-origin-secret') ?? '');
  return esperado.length > 0 && recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
};

const ipValido = (valor: string | undefined) => {
  const ip = valor?.trim() ?? '';
  return isIP(ip) ? ip : undefined;
};

// No site publicado, o IP do visitante vem da Vercel em x-vercel-forwarded-for,
// aceito apenas com o segredo. Quem chama o Render direto é identificado pelo
// cf-connecting-ip, preenchido na borda do Render.
export const porVisitante = (req: Request) => {
  const daVercel = veioDaVercel(req) ? ipValido(req.get('x-vercel-forwarded-for')) : undefined;
  return ipKeyGenerator(daVercel ?? ipValido(req.get('cf-connecting-ip')) ?? req.ip ?? '');
};
