

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { porVisitante } from '../config/limites';
import { login, loginDemo, logout } from '../controllers/LoginController';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  keyGenerator: porVisitante,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

// Segura a adivinhação de senha mesmo que o endereço do visitante seja falsificado.
const limitePorEmail = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  // os cabeçalhos da resposta são os do limite por visitante
  standardHeaders: false,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.body.email).trim().toLowerCase(),
  skip: (req) => typeof req.body?.email !== 'string',
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

// Entra sem senha, então só freia repetições. Folgado: várias pessoas podem dividir a mesma rede.
const limiteDemo = rateLimit({
  windowMs: 15 * 60 * 1000,
  keyGenerator: porVisitante,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Realiza a autenticação do usuário
 *     description: O token é devolvido em um cookie httpOnly, que o navegador envia sozinho.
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
router.post('/login', loginLimiter, limitePorEmail, login);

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
 *       429:
 *         description: Muitas tentativas
 */
router.post('/login/demo', limiteDemo, loginDemo);

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Encerra a sessão apagando o cookie
 *     security: []
 *     responses:
 *       204:
 *         description: Sessão encerrada
 */
router.post('/logout', logout);

export default router;
