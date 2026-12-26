

import { Router, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { UsuarioController } from '../controllers/usuariosController';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { Role } from '../config/roles';
import { somenteLeitura, usuarios } from '../database/usuarios';

const router = Router();
const usuarioController = new UsuarioController();

const limiteSenha = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

const limiteCadastro = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

// Impede que a conta de demonstração crie, altere ou exclua usuários.
const podeAlterar = (req: Request, res: Response, next: NextFunction) => {
  if (somenteLeitura(usuarios.find((u) => u.id === req.user?.sub))) {
    return res.status(403).json({ error: 'A conta de demonstração só pode visualizar os usuários.' });
  }
  next();
};

/**
 * @swagger
 * /cadastro:
 *   post:
 *     summary: Cadastro aberto de um novo Atendente
 *     security: []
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
 *                 example: maria@agencia.exemplo
 *               senha:
 *                 type: string
 *                 example: senha-com-8-ou-mais
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *       400:
 *         description: Dados inválidos ou e-mail em uso
 *       429:
 *         description: Muitas tentativas
 */
router.post('/cadastro', limiteCadastro, usuarioController.cadastrar);

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Lista todos os usuários
 *     description: Retorna um array com todos os usuários cadastrados. Somente Admin.
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 *       403:
 *         description: Sem permissão
 */
router.get('/usuarios', authenticate, authorize(Role.Admin), usuarioController.listar);

/**
 * @swagger
 * /usuarios/me:
 *   get:
 *     summary: Retorna o perfil do usuário logado
 *     description: Dados do próprio usuário (id, nome, email, role). Qualquer perfil.
 *     responses:
 *       200:
 *         description: Perfil do usuário logado
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 */
router.get('/usuarios/me', authenticate, usuarioController.me);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Cria um novo usuário
 *     description: Registra um novo usuário com a senha informada. Somente Admin.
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
 *         description: Usuário criado com sucesso
 *       400:
 *         description: Dados inválidos ou e-mail em uso
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 *       403:
 *         description: Sem permissão
 */
router.post('/usuarios', authenticate, authorize(Role.Admin), podeAlterar, usuarioController.criar);

/**
 * @swagger
 * /usuarios/senha:
 *   put:
 *     summary: Altera a senha do usuário logado
 *     description: Informa a senha atual e a nova senha. Os tokens antigos deixam de valer.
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
 *         description: Senha alterada com sucesso
 *       400:
 *         description: Dados inválidos ou senha atual incorreta
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 *       429:
 *         description: Muitas tentativas
 */
router.put('/usuarios/senha', authenticate, limiteSenha, usuarioController.atualizarSenha);

/**
 * @swagger
 * /usuarios/{id}:
 *   put:
 *     summary: Atualiza um usuário existente
 *     description: Altera nome, e-mail e role de um usuário pelo ID. Somente Admin. Não altera senha.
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
 *         description: Usuário atualizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 *       403:
 *         description: Sem permissão
 *       404:
 *         description: Usuário não encontrado
 */
router.put('/usuarios/:id', authenticate, authorize(Role.Admin), podeAlterar, usuarioController.atualizar);

/**
 * @swagger
 * /usuarios/{id}:
 *   delete:
 *     summary: Remove um usuário
 *     description: Exclui um usuário pelo ID. Somente Admin. Não permite excluir o próprio usuário.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 2
 *     responses:
 *       204:
 *         description: Usuário removido com sucesso
 *       400:
 *         description: ID inválido ou autoexclusão
 *       401:
 *         description: Não autenticado (token ausente, inválido ou expirado)
 *       403:
 *         description: Sem permissão
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/usuarios/:id', authenticate, authorize(Role.Admin), podeAlterar, usuarioController.deletar);

export default router;
