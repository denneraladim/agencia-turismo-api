import 'dotenv/config';
import cookieParser from 'cookie-parser';
import express, { type ErrorRequestHandler } from 'express';
import { corsConfigurado } from './config/cors';
import LoginRoutes from './routes/LoginRoutes';
import usuariosRoutes from './routes/usuariosRoutes';
import destinosRoutes from './routes/destinosRoutes';
import senhaRoutes from './routes/senhaRoutes';
import pedidosRoutes from './routes/pedidosRoutes';
import { setupSwagger } from './config/swagger';
import { prepararBanco } from './database/esquema';

const app = express();

app.disable('x-powered-by');

if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
  app.set('trust proxy', 1);
}

app.use(corsConfigurado);
app.use(express.json());
app.use(cookieParser());

app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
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

const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  const status = erro.status ?? 500;
  if (status >= 500) console.error(erro);
  res.status(status).json({ error: status >= 500 ? 'Erro interno. Tente novamente.' : 'Requisição inválida.' });
};
app.use(tratarErro);

const PORT = process.env.PORT || 3001;

const iniciar = async () => {
  await prepararBanco();
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
};

if (require.main === module) {
  iniciar().catch((erro) => {
    console.error('Não foi possível preparar o banco de dados:', erro.message);
    process.exit(1);
  });
}

export default app;
