

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { UsuarioController } from '../controllers/usuariosController';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { Role } from '../config/roles';

const router = Router();
const usuarioController = new UsuarioController();

const limiteSenha = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Lista os usuários (só Admin)
 *     responses:
 *       200:
 *         description: Lista de usuários
 *       401:
 *         description: Sem login
 *       403:
 *         description: Sem permissão
 */
router.get('/usuarios', authenticate, authorize(Role.Admin), usuarioController.listar);

/**
 * @swagger
 * /usuarios/me:
 *   get:
 *     summary: Mostra o usuário logado
 *     responses:
 *       200:
 *         description: Dados do usuário
 *       401:
 *         description: Sem login
 */
router.get('/usuarios/me', authenticate, usuarioController.me);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Cria um usuário (só Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Maria Silva
 *               email:
 *                 type: string
 *                 example: maria@agencia.com
 *               senha:
 *                 type: string
 *                 example: senha-com-8-ou-mais
 *               role:
 *                 type: integer
 *                 description: 1 = Admin, 2 = Atendente
 *                 example: 2
 *     responses:
 *       201:
 *         description: Usuário criado
 *       400:
 *         description: Dados inválidos ou e-mail em uso
 */
router.post('/usuarios', authenticate, authorize(Role.Admin), usuarioController.criar);

/**
 * @swagger
 * /usuarios/senha:
 *   put:
 *     summary: Troca a própria senha
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [senhaAtual, novaSenha]
 *             properties:
 *               senhaAtual:
 *                 type: string
 *               novaSenha:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha alterada
 *       400:
 *         description: Dados inválidos ou senha atual incorreta
 */
router.put('/usuarios/senha', authenticate, limiteSenha, usuarioController.atualizarSenha);

/**
 * @swagger
 * /usuarios/{id}:
 *   put:
 *     summary: Atualiza um usuário (só Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 2
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Maria Souza
 *               email:
 *                 type: string
 *                 example: maria@agencia.com
 *               role:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Usuário atualizado
 *       404:
 *         description: Usuário não encontrado
 */
router.put('/usuarios/:id', authenticate, authorize(Role.Admin), usuarioController.atualizar);

/**
 * @swagger
 * /usuarios/{id}:
 *   delete:
 *     summary: Remove um usuário (só Admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 2
 *     responses:
 *       204:
 *         description: Usuário removido
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/usuarios/:id', authenticate, authorize(Role.Admin), usuarioController.deletar);

export default router;
