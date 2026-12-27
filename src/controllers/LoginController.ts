

import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { COOKIE_SESSAO, opcoesCookie } from '../config/sessao';
import { buscarDemo, buscarPorEmail, type Usuario } from '../database/usuarios';

const abrirSessao = (res: Response, usuario: Usuario, secret: string) => {
  const token = jwt.sign({ sub: String(usuario.id), ver: usuario.tokenVersion }, secret, {
    algorithm: 'HS256',
    expiresIn: '1d',
  });

  // o token vai só no cookie, nunca no corpo da resposta
  res.cookie(COOKIE_SESSAO, token, opcoesCookie());

  return res.status(200).json({
    user: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role },
  });
};

// Apaga só o cookie deste navegador: a conta de demonstração é de vários visitantes.
export const logout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_SESSAO, opcoesCookie());
  return res.status(204).end();
};

// Entra na conta de demonstração, sem senha.
export const loginDemo = async (_req: Request, res: Response) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ erro: 'Configuração de autenticação ausente.' });
  }

  const usuario = await buscarDemo();
  if (!usuario) {
    return res.status(404).json({ erro: 'O acesso de demonstração está desligado.' });
  }

  return abrirSessao(res, usuario, secret);
};

export const login = async (req: Request, res: Response) => {
  const { email, senha } = req.body ?? {};

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }
  if (typeof email !== 'string' || typeof senha !== 'string') {
    return res.status(400).json({ erro: 'Dados inválidos.' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ erro: 'Configuração de autenticação ausente.' });
  }

  const usuario = await buscarPorEmail(email.trim().toLowerCase());
  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }

  return abrirSessao(res, usuario, secret);
};
