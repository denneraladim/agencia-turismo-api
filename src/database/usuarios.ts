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
  // criada por um visitante em /cadastro
  visitante?: boolean;
}

// Dados em memória até o banco de dados ser conectado.
export const usuarios: Usuario[] = [];
let proximoId = 1;

export function inserirUsuario(dados: Omit<Usuario, 'id' | 'tokenVersion'>): Usuario {
  const usuario: Usuario = { id: proximoId++, tokenVersion: 0, ...dados };
  usuarios.push(usuario);
  return usuario;
}

// A conta de demonstração nunca muda. As contas de visitantes também não, no
// servidor publicado, para um visitante não mexer na conta de outro.
export const protegido = (usuario: Usuario) =>
  usuario.demo === true || (usuario.visitante === true && process.env.MODO_DESENVOLVIMENTO !== 'true');

// Sem banco, os usuários iniciais são recriados a cada início do servidor.
const { ADMIN_SENHA, MODO_DESENVOLVIMENTO } = process.env;
const demonstracao = MODO_DESENVOLVIMENTO === 'true';

// Usuários fictícios de exemplo. Em desenvolvimento entram com ADMIN_SENHA;
// no servidor publicado, ninguém conhece a senha.
if (demonstracao ? ADMIN_SENHA : process.env.ADMIN_DEMO === 'true') {
  const senha = bcrypt.hashSync((demonstracao && ADMIN_SENHA) || randomUUID(), 10);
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
