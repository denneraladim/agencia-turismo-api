

import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { usuarios } from '../database/usuarios';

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

  const usuario = usuarios.find((u) => u.email === email.trim().toLowerCase());
  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }

  const token = jwt.sign({ sub: String(usuario.id), ver: usuario.tokenVersion }, secret, {
    algorithm: 'HS256',
    expiresIn: '1d',
  });

  return res.status(200).json({
    token,
    user: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role },
  });
};
