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

// Sem banco, o primeiro Admin vem do .env a cada início do servidor.
const { ADMIN_EMAIL, ADMIN_SENHA } = process.env;
if (ADMIN_EMAIL && ADMIN_SENHA) {
  inserirUsuario({
    nome: 'Administrador',
    email: ADMIN_EMAIL.trim().toLowerCase(),
    senha: bcrypt.hashSync(ADMIN_SENHA, 10),
    role: Role.Admin,
  });
}
