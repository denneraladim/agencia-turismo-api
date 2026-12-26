import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Role } from '../config/roles';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string; // hash, nunca a senha em texto
  role: Role;
  tokenVersion: number;
  // pedido de "esqueci a senha": guarda só o hash do código, nunca o código
  redefinicao?: { hash: string; expira: number };
  // conta do botão "Entrar como Admin (demonstração)": ninguém altera
  demo?: boolean;
}

// Dados em memória até o banco de dados ser conectado.
export const usuarios: Usuario[] = [];
let proximoId = 1;

export function inserirUsuario(dados: Omit<Usuario, 'id' | 'tokenVersion'>): Usuario {
  const usuario: Usuario = { id: proximoId++, tokenVersion: 0, ...dados };
  usuarios.push(usuario);
  return usuario;
}

// No servidor publicado, a conta de demonstração só visualiza os usuários.
export const somenteLeitura = (usuario?: Usuario) =>
  usuario?.demo === true && process.env.MODO_DESENVOLVIMENTO !== 'true';

// Sem banco, os usuários iniciais são recriados a cada início do servidor.
const { ADMIN_SENHA, MODO_DESENVOLVIMENTO } = process.env;
const demonstracao = MODO_DESENVOLVIMENTO === 'true';

// Os mesmos usuários de demonstração do frontend, só em desenvolvimento.
if (demonstracao && ADMIN_SENHA) {
  const senha = bcrypt.hashSync(ADMIN_SENHA, 10);
  inserirUsuario({ nome: 'Ana Souza', email: 'ana.souza@agencia.exemplo', senha, role: Role.Atendente });
  inserirUsuario({ nome: 'Bruno Lima', email: 'bruno.lima@agencia.exemplo', senha, role: Role.Atendente });
}

// Acesso de demonstração: qualquer visitante entra, sem senha. Só existe se for ligado.
if (process.env.ADMIN_DEMO === 'true' || demonstracao) {
  inserirUsuario({
    nome: 'Visitante Demo',
    email: 'demo@agencia.exemplo',
    senha: bcrypt.hashSync(randomUUID(), 10), // ninguém conhece: a entrada é por /login/demo
    role: Role.Admin,
    demo: true,
  });
}
