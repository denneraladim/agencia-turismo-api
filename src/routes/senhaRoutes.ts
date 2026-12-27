import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { porVisitante } from '../config/limites';
import { esqueciSenha, redefinirSenha } from '../controllers/senhaController';

const router = Router();

const limite = rateLimit({
  windowMs: 15 * 60 * 1000,
  keyGenerator: porVisitante,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente novamente em alguns minutos.' },
});

/**
 * @swagger
 * /senha/esqueci:
 *   post:
 *     summary: Gera o link de redefinição de senha no terminal (só em desenvolvimento)
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Pedido recebido, com ou sem conta para o e-mail
 *       404:
 *         description: Indisponível fora do modo de desenvolvimento
 */
router.post('/senha/esqueci', limite, esqueciSenha);

/**
 * @swagger
 * /senha/redefinir:
 *   post:
 *     summary: Define uma nova senha com o código do link
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [codigo, novaSenha]
 *             properties:
 *               codigo:
 *                 type: string
 *               novaSenha:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha redefinida
 *       400:
 *         description: Link inválido ou expirado, ou senha inválida
 */
router.post('/senha/redefinir', limite, redefinirSenha);

export default router;
