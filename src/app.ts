import cookieParser from 'cookie-parser';
import express, { type ErrorRequestHandler } from 'express';
import { corsConfigurado } from './config/cors';
import LoginRoutes from './routes/LoginRoutes';
import usuariosRoutes from './routes/usuariosRoutes';
import destinosRoutes from './routes/destinosRoutes';
import senhaRoutes from './routes/senhaRoutes';
import pedidosRoutes from './routes/pedidosRoutes';
import { setupSwagger } from './config/swagger';

const app = express();

// No servidor, a API fica atrás de um proxy: sem isto, o limite de tentativas
// seria o mesmo para todos os visitantes. O 1 confia só no último salto.
if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
  app.set('trust proxy', 1);
}

app.use(corsConfigurado);
app.use(express.json());
app.use(cookieParser());

// Nada da API fica guardado no navegador ou em proxies: há dados de usuários e de pedidos.
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(LoginRoutes);
app.use(usuariosRoutes);
app.use(destinosRoutes);
app.use(senhaRoutes);
app.use(pedidosRoutes);

if (process.env.MODO_DESENVOLVIMENTO === 'true') {
  setupSwagger(app);
}

// Erros inesperados (banco fora do ar, por exemplo) sem mostrar detalhes internos.
const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  const status = erro.status ?? 500;
  if (status >= 500) console.error(erro);
  res.status(status).json({ error: status >= 500 ? 'Erro interno. Tente novamente.' : 'Requisição inválida.' });
};
app.use(tratarErro);

export default app;
