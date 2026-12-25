import express from 'express';
import destinosRoutes from './routes/destinosRoutes';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(destinosRoutes);

export default app;
