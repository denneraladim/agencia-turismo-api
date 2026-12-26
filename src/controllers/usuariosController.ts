

import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { Role } from '../config/roles';
import { inserirUsuario, protegido, usuarios, type Usuario } from '../database/usuarios';

// Nunca devolve o hash da senha.
const publico = ({ id, nome, email, role }: Usuario) => ({ id, nome, email, role });

// ma***@gmail.com
const mascarar = (email: string) => {
  const [nome = '', dominio = ''] = email.split('@');
  return `${nome.slice(0, Math.min(2, nome.length - 1))}***@${dominio}`;
};

// Com a demonstração ligada, qualquer visitante vira Admin, então os e-mails
// dos outros usuários aparecem escondidos. Em desenvolvimento aparecem completos.
const visivelPara = (req: Request) => {
  const ocultar = process.env.MODO_DESENVOLVIMENTO !== 'true' && usuarios.some((u) => u.demo);

  return (usuario: Usuario) => {
    const dados = { ...publico(usuario), protegido: protegido(usuario) };
    return ocultar && usuario.id !== req.user?.sub ? { ...dados, email: mascarar(dados.email) } : dados;
  };
};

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
    return this.criar(req, res, true);
  };

  public async listar(req: Request, res: Response): Promise<Response> {
    return res.json(usuarios.map(visivelPara(req)));
  }

  public async me(req: Request, res: Response): Promise<Response> {
    const usuario = usuarios.find((u) => u.id === req.user?.sub);
    if (!usuario) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }
    return res.json(publico(usuario));
  }

  public async criar(req: Request, res: Response, visitante?: unknown): Promise<Response> {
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

    const usuario = inserirUsuario({
      nome: nome.trim(),
      email: emailFinal,
      senha: hash,
      role,
      visitante: visitante === true, // pelo Express, o 3º argumento é o next
    });
    return res.status(201).json(visivelPara(req)(usuario));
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
    if (protegido(usuario)) {
      return res.status(403).json({ error: 'Este usuário é protegido e não pode ser alterado.' });
    }
    if (id === req.user?.sub && role !== undefined && role !== Role.Admin) {
      return res.status(400).json({ error: 'Você não pode remover seu próprio acesso de Admin.' });
    }

    // o formulário devolve o e-mail escondido quando ele não foi trocado
    const informado = email?.trim().toLowerCase();
    const emailFinal = informado === mascarar(usuario.email) ? undefined : informado;
    if (emailFinal && emailEmUso(emailFinal, id)) {
      return res.status(400).json({ error: 'Este e-mail já está em uso.' });
    }

    usuario.nome = nome?.trim() ?? usuario.nome;
    usuario.email = emailFinal ?? usuario.email;
    usuario.role = role ?? usuario.role;

    return res.json(visivelPara(req)(usuario));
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
    if (usuario.demo) {
      return res.status(403).json({ erro: 'A conta de demonstração não permite trocar a senha.' });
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

    if (protegido(usuarios[indice]!)) {
      return res.status(403).json({ error: 'Este usuário é protegido e não pode ser excluído.' });
    }

    usuarios.splice(indice, 1);
    return res.status(204).send();
  }
}
