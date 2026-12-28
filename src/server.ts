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

// não anuncia a tecnologia usada
app.disable('x-powered-by');

// No servidor, a API fica atrás de um proxy: sem isto, o limite de tentativas
// seria o mesmo para todos os visitantes. O 1 confia só no último salto.
if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
  app.set('trust proxy', 1);
}

// A API local entra como Admin sem senha e só escuta este computador. Conferir o
// endereço chamado impede que outro site chegue a ela apontando o próprio domínio
// para cá (DNS rebinding).
if (process.env.MODO_DESENVOLVIMENTO === 'true') {
  app.use((req, res, next) => {
    if (['localhost', '127.0.0.1', '[::1]'].includes(req.hostname)) return next();
    res.status(403).json({ error: 'Em desenvolvimento, a API só responde em localhost.' });
  });
}

app.use(corsConfigurado);
app.use(express.json());
app.use(cookieParser());

// Nada da API fica guardado no navegador ou em proxies: há dados de usuários e de pedidos.
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  // o navegador não adivinha o tipo do conteúdo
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

// Erros inesperados (banco fora do ar, por exemplo) sem mostrar detalhes internos.
const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  const status = erro.status ?? 500;
  if (status >= 500) console.error(erro);
  res.status(status).json({ error: status >= 500 ? 'Erro interno. Tente novamente.' : 'Requisição inválida.' });
};
app.use(tratarErro);

const PORT = process.env.PORT || 3001;

const iniciar = async () => {
  await prepararBanco();
  const avisar = () => console.log(`Servidor rodando em http://localhost:${PORT}`);
  // Em desenvolvimento há Admin sem senha: só este computador pode chamar a API.
  if (process.env.MODO_DESENVOLVIMENTO === 'true') app.listen(Number(PORT), 'localhost', avisar);
  else app.listen(PORT, avisar);
};

// Os testes importam o app sem ligar o servidor nem preparar o banco.
if (require.main === module) {
  iniciar().catch((erro) => {
    console.error('Não foi possível preparar o banco de dados:', erro.message);
    process.exit(1);
  });
}

export default app;
