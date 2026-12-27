import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { porVisitante } from '../config/limites';
import { PedidosController } from '../controllers/pedidosController';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { somenteDesenvolvimento } from '../middlewares/somenteDesenvolvimento';
import { Role } from '../config/roles';

const router = Router();
const pedidosController = new PedidosController();

const limitePedido = rateLimit({
  windowMs: 15 * 60 * 1000,
  keyGenerator: porVisitante,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

/**
 * @swagger
 * /pedidos:
 *   post:
 *     summary: Envia um pedido de orçamento
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, telefone, destino]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Maria Exemplo
 *               telefone:
 *                 type: string
 *                 example: (31) 90000-1234
 *               destino:
 *                 type: string
 *                 example: Gramado
 *     responses:
 *       201:
 *         description: Pedido recebido
 *       400:
 *         description: Dados inválidos
 *       429:
 *         description: Muitas tentativas
 */
router.post('/pedidos', limitePedido, pedidosController.criar);

/**
 * @swagger
 * /pedidos:
 *   get:
 *     summary: Lista os pedidos recebidos
 *     description: Do mais novo para o mais antigo, com o telefone escondido em parte fora do modo de desenvolvimento. Admin e Atendente.
 *     responses:
 *       200:
 *         description: Lista de pedidos
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão
 */
router.get('/pedidos', authenticate, authorize(Role.Admin, Role.Atendente), pedidosController.listar);

/**
 * @swagger
 * /pedidos/{id}/atendido:
 *   put:
 *     summary: Marca um pedido como atendido
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Pedido atualizado
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão
 *       404:
 *         description: Pedido não encontrado
 */
router.put('/pedidos/:id/atendido', authenticate, authorize(Role.Admin, Role.Atendente), pedidosController.atender);

/**
 * @swagger
 * /pedidos/{id}:
 *   delete:
 *     summary: Exclui um pedido
 *     description: Somente Admin, e só em modo de desenvolvimento.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       204:
 *         description: Pedido excluído
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão, ou servidor publicado
 *       404:
 *         description: Pedido não encontrado
 */
router.delete('/pedidos/:id', authenticate, authorize(Role.Admin), somenteDesenvolvimento, pedidosController.excluir);

export default router;
