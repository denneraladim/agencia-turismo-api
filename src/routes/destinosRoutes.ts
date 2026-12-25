import { Router } from 'express';
import { DestinosController } from '../controllers/destinosController';

const routes = Router();
const destinosController = new DestinosController();

routes.get('/destinos', destinosController.listar);
routes.get('/destinos/:id', destinosController.buscarPorId);
routes.post('/destinos', destinosController.criar);
routes.put('/destinos/:id', destinosController.atualizar);
routes.delete('/destinos/:id', destinosController.deletar);

export default routes;
