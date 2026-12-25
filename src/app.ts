import express from 'express';
import destinosRoutes from './routes/destinosRoutes';
import { setupSwagger } from './config/swagger';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(destinosRoutes);

if (process.env.MODO_DESENVOLVIMENTO === 'true') {
  setupSwagger(app);
}

export default app;
