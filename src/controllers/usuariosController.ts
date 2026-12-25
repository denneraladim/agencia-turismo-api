

import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { Role } from '../config/roles';
import { inserirUsuario, usuarios, type Usuario } from '../database/usuarios';

// Nunca devolve o hash da senha.
const publico = ({ id, nome, email, role }: Usuario) => ({ id, nome, email, role });

const nomeValido = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= 255;
const emailValido = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const senhaValida = (v: unknown): v is string =>
  typeof v === 'string' && v.length >= 8 && Buffer.byteLength(v) <= 72;
const roleValida = (v: unknown): v is Role => v === Role.Admin || v === Role.Atendente;

const emailEmUso = (email: string, ignorarId?: number) =>
  usuarios.some((u) => u.email === email && u.id !== ignorarId);

export class UsuarioController {
  // Cadastro aberto: o perfil é sempre Atendente, mesmo que o corpo peça outro.
  public cadastrar = (req: Request, res: Response): Promise<Response> => {
    const { nome, email, senha } = req.body ?? {};
    req.body = { nome, email, senha, role: Role.Atendente };
    return this.criar(req, res);
  };

  public async listar(_req: Request, res: Response): Promise<Response> {
    return res.json(usuarios.map(publico));
  }

  public async me(req: Request, res: Response): Promise<Response> {
    const usuario = usuarios.find((u) => u.id === req.user?.sub);
    if (!usuario) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }
    return res.json(publico(usuario));
  }

  public async criar(req: Request, res: Response): Promise<Response> {
    const { nome, email, senha, role = Role.Atendente } = req.body ?? {};

    if (!nomeValido(nome) || !emailValido(email)) {
      return res.status(400).json({ error: 'Nome e e-mail são obrigatórios.' });
    }
    if (!senhaValida(senha)) {
      return res.status(400).json({ error: 'A senha precisa ter de 8 a 72 caracteres.' });
    }
    if (!roleValida(role)) {
      return res.status(400).json({ error: 'Role inválida.' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const emailFinal = email.trim().toLowerCase();
    if (emailEmUso(emailFinal)) {
      return res.status(400).json({ error: 'Este e-mail já está em uso.' });
    }

    const usuario = inserirUsuario({ nome: nome.trim(), email: emailFinal, senha: hash, role });
    return res.status(201).json(publico(usuario));
  }

  public async atualizar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID do usuário não informado ou inválido.' });
    }

    const { nome, email, role } = req.body ?? {};
    if (nome !== undefined && !nomeValido(nome)) {
      return res.status(400).json({ error: 'Nome inválido.' });
    }
    if (email !== undefined && !emailValido(email)) {
      return res.status(400).json({ error: 'E-mail inválido.' });
    }
    if (role !== undefined && !roleValida(role)) {
      return res.status(400).json({ error: 'Role inválida.' });
    }

    const usuario = usuarios.find((u) => u.id === id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }
    if (id === req.user?.sub && role !== undefined && role !== Role.Admin) {
      return res.status(400).json({ error: 'Você não pode remover seu próprio acesso de Admin.' });
    }

    const emailFinal = email?.trim().toLowerCase();
    if (emailFinal && emailEmUso(emailFinal, id)) {
      return res.status(400).json({ error: 'Este e-mail já está em uso.' });
    }

    usuario.nome = nome?.trim() ?? usuario.nome;
    usuario.email = emailFinal ?? usuario.email;
    usuario.role = role ?? usuario.role;

    return res.json(publico(usuario));
  }

  public async atualizarSenha(req: Request, res: Response): Promise<Response> {
    const { senhaAtual, novaSenha } = req.body ?? {};

    if (typeof senhaAtual !== 'string' || !senhaValida(novaSenha)) {
      return res.status(400).json({ erro: 'Informe a senha atual e uma nova senha de 8 a 72 caracteres.' });
    }

    const usuario = usuarios.find((u) => u.id === req.user?.sub);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    if (!(await bcrypt.compare(senhaAtual, usuario.senha))) {
      return res.status(400).json({ erro: 'A senha atual está incorreta.' });
    }

    usuario.senha = await bcrypt.hash(novaSenha, 10);
    usuario.tokenVersion++; // derruba os tokens antigos

    return res.json({ message: 'Senha alterada. Faça login novamente.' });
  }

  public async deletar(req: Request, res: Response): Promise<Response> {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID do usuário não informado ou inválido.' });
    }
    if (id === req.user?.sub) {
      return res.status(400).json({ error: 'Você não pode excluir o próprio usuário.' });
    }

    const indice = usuarios.findIndex((u) => u.id === id);
    if (indice === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    usuarios.splice(indice, 1);
    return res.status(204).send();
  }
}
