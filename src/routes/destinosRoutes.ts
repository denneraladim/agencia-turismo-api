import { Router } from 'express';
import { DestinosController } from '../controllers/destinosController';
import { Role } from '../config/roles';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { somenteDesenvolvimento } from '../middlewares/somenteDesenvolvimento';

const routes = Router();
const destinosController = new DestinosController();

/**
 * @swagger
 * /destinos:
 *   get:
 *     summary: Lista todos os destinos
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de destinos retornada com sucesso
 */
routes.get('/destinos', destinosController.listar);

/**
 * @swagger
 * /destinos/permissoes:
 *   get:
 *     summary: Diz se os destinos podem ser alterados neste servidor
 *     description: Somente Admin. Retorna editavel = false no servidor publicado.
 *     responses:
 *       200:
 *         description: Permissões retornadas
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão
 */
// antes de /destinos/:id, para "permissoes" não ser lido como um ID
routes.get('/destinos/permissoes', authenticate, authorize(Role.Admin), destinosController.permissoes);

/**
 * @swagger
 * /destinos/{id}:
 *   get:
 *     summary: Busca um destino por ID
 *     security: []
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
 *     description: Somente Admin e só em modo de desenvolvimento.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, cidade, uf, preco, dias]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Gramado
 *               cidade:
 *                 type: string
 *                 example: Gramado
 *               uf:
 *                 type: string
 *                 example: RS
 *               preco:
 *                 type: integer
 *                 description: Em reais
 *                 example: 110
 *               dias:
 *                 type: integer
 *                 example: 4
 *               pais:
 *                 type: string
 *                 example: Brasil
 *               descricao:
 *                 type: string
 *                 example: Serra Gaúcha
 *               passeios:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Passeio pelo centro e Lago Negro]
 *               ativo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Destino criado com sucesso
 *       400:
 *         description: Dados inválidos ou campos obrigatórios faltando
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão ou servidor publicado (somente leitura)
 */
routes.post('/destinos', authenticate, authorize(Role.Admin), somenteDesenvolvimento, destinosController.criar);

/**
 * @swagger
 * /destinos/{id}:
 *   put:
 *     summary: Atualiza um destino existente
 *     description: Somente Admin e só em modo de desenvolvimento.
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
 *               cidade:
 *                 type: string
 *                 example: Gramado
 *               uf:
 *                 type: string
 *                 example: RS
 *               preco:
 *                 type: integer
 *                 description: Em reais
 *                 example: 110
 *               dias:
 *                 type: integer
 *                 example: 4
 *               pais:
 *                 type: string
 *                 example: Brasil
 *               descricao:
 *                 type: string
 *                 example: Serra Gaúcha
 *               passeios:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Passeio pelo centro e Lago Negro]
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
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão ou servidor publicado (somente leitura)
 */
routes.put('/destinos/:id', authenticate, authorize(Role.Admin), somenteDesenvolvimento, destinosController.atualizar);

/**
 * @swagger
 * /destinos/{id}:
 *   delete:
 *     summary: Remove um destino
 *     description: Somente Admin e só em modo de desenvolvimento.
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
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão ou servidor publicado (somente leitura)
 */
routes.delete('/destinos/:id', authenticate, authorize(Role.Admin), somenteDesenvolvimento, destinosController.deletar);

export default routes;
