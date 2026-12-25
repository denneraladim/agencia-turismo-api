

import { Router } from 'express';
import { DestinosController } from '../controllers/destinosController';

const routes = Router();
const destinosController = new DestinosController();

/**
 * @swagger
 * /destinos:
 *   get:
 *     summary: Lista todos os destinos
 *     responses:
 *       200:
 *         description: Lista de destinos retornada com sucesso
 */
routes.get('/destinos', destinosController.listar);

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
 *       200:
 *         description: Destino encontrado com sucesso
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Destino não encontrado
 */
routes.get('/destinos/:id', destinosController.buscarPorId);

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
 *       201:
 *         description: Destino criado com sucesso
 *       400:
 *         description: Dados inválidos ou campos obrigatórios faltando
 */
routes.post('/destinos', destinosController.criar);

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
 *       200:
 *         description: Destino atualizado com sucesso
 *       400:
 *         description: ID ou dados inválidos
 *       404:
 *         description: Destino não encontrado
 */
routes.put('/destinos/:id', destinosController.atualizar);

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
 *       204:
 *         description: Destino removido com sucesso (Sem conteúdo)
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Destino não encontrado
 */
routes.delete('/destinos/:id', destinosController.deletar);

export default routes;
