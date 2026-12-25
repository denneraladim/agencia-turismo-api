

import { Router } from 'express';
import { DestinosController } from '../controllers/destinosController';
import { authenticate } from '../middlewares/authenticate';

const routes = Router();
const destinosController = new DestinosController();

/**
 * @swagger
 * /destinos:
 *   get:
 *     summary: Lista todos os destinos
 *     responses:
 *       401:
 *         description: Sem login
 *       200:
 *         description: Lista de destinos retornada com sucesso
 */
routes.get('/destinos', authenticate, destinosController.listar);

/**
 * @swagger
 * /destinos/{id}:
 *   get:
 *     summary: Busca um destino por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       401:
 *         description: Sem login
 *       200:
 *         description: Destino encontrado com sucesso
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Destino não encontrado
 */
routes.get('/destinos/:id', authenticate, destinosController.buscarPorId);

/**
 * @swagger
 * /destinos:
 *   post:
 *     summary: Cria um novo destino
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - pais
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Gramado
 *               pais:
 *                 type: string
 *                 example: Brasil
 *               descricao:
 *                 type: string
 *                 example: Serra Gaúcha
 *               ativo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       401:
 *         description: Sem login
 *       201:
 *         description: Destino criado com sucesso
 *       400:
 *         description: Dados inválidos ou campos obrigatórios faltando
 */
routes.post('/destinos', authenticate, destinosController.criar);

/**
 * @swagger
 * /destinos/{id}:
 *   put:
 *     summary: Atualiza um destino existente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Gramado
 *               pais:
 *                 type: string
 *                 example: Brasil
 *               descricao:
 *                 type: string
 *                 example: Serra Gaúcha
 *               ativo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       401:
 *         description: Sem login
 *       200:
 *         description: Destino atualizado com sucesso
 *       400:
 *         description: ID ou dados inválidos
 *       404:
 *         description: Destino não encontrado
 */
routes.put('/destinos/:id', authenticate, destinosController.atualizar);

/**
 * @swagger
 * /destinos/{id}:
 *   delete:
 *     summary: Remove um destino
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       401:
 *         description: Sem login
 *       204:
 *         description: Destino removido com sucesso (Sem conteúdo)
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Destino não encontrado
 */
routes.delete('/destinos/:id', authenticate, destinosController.deletar);

export default routes;
