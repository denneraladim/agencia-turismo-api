

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, loginDemo } from '../controllers/LoginController';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Realiza a autenticação do usuário
 *     description: Copie o token da resposta e cole no botão Authorize.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@agencia.exemplo
 *               senha:
 *                 type: string
 *                 example: sua-senha
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: E-mail ou senha inválidos
 *       429:
 *         description: Muitas tentativas
 */
router.post('/login', loginLimiter, login);

/**
 * @swagger
 * /login/demo:
 *   post:
 *     summary: Entra na conta de demonstração, sem senha
 *     security: []
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       404:
 *         description: Demonstração desligada
 */
router.post('/login/demo', loginDemo);

export default router;
