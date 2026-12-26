import cors from 'cors';

// Endereços de site autorizados a chamar a API, separados por vírgula em FRONTEND_URL.
// Sem a variável, só o frontend local é liberado, e apenas em desenvolvimento.
const padrao = process.env.MODO_DESENVOLVIMENTO === 'true' ? 'http://localhost:5174' : '';

const origens = (process.env.FRONTEND_URL ?? padrao)
  .split(',')
  .map((origem) => origem.trim().replace(/\/$/, ''))
  .filter(Boolean);

export const corsConfigurado = cors({
  origin: origens,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
