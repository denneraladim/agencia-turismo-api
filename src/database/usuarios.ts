import bcrypt from 'bcryptjs';
import { Role } from '../config/roles';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string; // hash, nunca a senha em texto
  role: Role;
  tokenVersion: number;
}

// Dados em memória até o banco de dados ser conectado.
export const usuarios: Usuario[] = [];
let proximoId = 1;

export function inserirUsuario(dados: Omit<Usuario, 'id' | 'tokenVersion'>): Usuario {
  const usuario: Usuario = { id: proximoId++, tokenVersion: 0, ...dados };
  usuarios.push(usuario);
  return usuario;
}

// Sem banco, os usuários iniciais são recriados a cada início do servidor.
const { ADMIN_EMAIL, ADMIN_SENHA, MODO_DESENVOLVIMENTO } = process.env;
const demonstracao = MODO_DESENVOLVIMENTO === 'true';

if (ADMIN_EMAIL && ADMIN_SENHA) {
  const senha = bcrypt.hashSync(ADMIN_SENHA, 10);
  inserirUsuario({
    nome: demonstracao ? 'Administrador Demo' : 'Administrador',
    email: ADMIN_EMAIL.trim().toLowerCase(),
    senha,
    role: Role.Admin,
  });

  // Os mesmos usuários de demonstração do frontend, só em desenvolvimento.
  if (demonstracao) {
    inserirUsuario({ nome: 'Ana Souza', email: 'ana.souza@agencia.exemplo', senha, role: Role.Atendente });
    inserirUsuario({ nome: 'Bruno Lima', email: 'bruno.lima@agencia.exemplo', senha, role: Role.Atendente });
  }
}
