import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { buscarPorEmail, buscarPorRedefinicao, guardarRedefinicao, trocarSenha } from '../database/usuarios';

const VALIDADE = 30 * 60 * 1000;
const hashDe = (codigo: string) => createHash('sha256').update(codigo).digest('hex');

export const esqueciSenha = async (req: Request, res: Response) => {
  if (process.env.MODO_DESENVOLVIMENTO !== 'true') {
    return res.status(404).json({ erro: 'A recuperação de senha não está disponível nesta demonstração.' });
  }

  const { email } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ erro: 'Informe o e-mail.' });
  }

  const usuario = await buscarPorEmail(email.trim().toLowerCase());
  if (usuario && !usuario.demo) {
    const codigo = randomBytes(32).toString('hex');
    await guardarRedefinicao(usuario.id, hashDe(codigo), new Date(Date.now() + VALIDADE));
    const site = process.env.FRONTEND_URL?.split(',')[0].trim().replace(/\/$/, '') || 'http://localhost:5174';
    console.log(`Redefinição de senha (vale 30 minutos): ${site}/redefinir-senha#${codigo}`);
  }

  return res.json({ message: 'Se o e-mail estiver cadastrado, o link foi gerado no terminal da API.' });
};

export const redefinirSenha = async (req: Request, res: Response) => {
  const { codigo, novaSenha } = req.body ?? {};

  if (typeof novaSenha !== 'string' || novaSenha.length < 8 || Buffer.byteLength(novaSenha) > 72) {
    return res.status(400).json({ erro: 'A senha precisa ter de 8 a 72 caracteres.' });
  }

  const hash = typeof codigo === 'string' ? hashDe(codigo) : '';
  const usuario = await buscarPorRedefinicao(hash);
  if (!usuario) {
    return res.status(400).json({ erro: 'Link inválido ou expirado. Peça um novo.' });
  }

  await trocarSenha(usuario.id, await bcrypt.hash(novaSenha, 10));

  return res.json({ message: 'Senha redefinida.' });
};
