import { isIP } from 'node:net';
import type { Request } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';

// O site publicado chama a API pela Vercel, então o req.ip é de um servidor do meio
// do caminho. A Vercel informa o endereço do visitante neste cabeçalho.
// Quem chamar o Render direto consegue inventar o valor: por isso o login tem
// também um limite por e-mail.
export const porVisitante = (req: Request) => {
  const informado = req.get('x-vercel-forwarded-for')?.split(',')[0].trim();
  return ipKeyGenerator(informado && isIP(informado) ? informado : (req.ip ?? ''));
};
