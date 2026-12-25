import express from 'express';
import { corsConfigurado } from './config/cors';
import LoginRoutes from './routes/LoginRoutes';
import usuariosRoutes from './routes/usuariosRoutes';
import destinosRoutes from './routes/destinosRoutes';
import { setupSwagger } from './config/swagger';

const app = express();

app.use(corsConfigurado);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(LoginRoutes);
app.use(usuariosRoutes);
app.use(destinosRoutes);

if (process.env.MODO_DESENVOLVIMENTO === 'true') {
  setupSwagger(app);
}

export default app;
