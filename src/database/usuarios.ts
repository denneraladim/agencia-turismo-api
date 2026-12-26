import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Role } from '../config/roles';
import { consultar } from './conexao';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string; // hash, nunca a senha em texto
  role: Role;
  tokenVersion: number;
  // conta do botão "Entrar como Admin (demonstração)": ninguém altera
  demo: boolean;
  // criada por um visitante em /cadastro
  visitante: boolean;
}

type NovoUsuario = Pick<Usuario, 'nome' | 'email' | 'senha' | 'role'> &
  Partial<Pick<Usuario, 'demo' | 'visitante'>>;

const COLUNAS = 'id, nome, email, senha, role, token_version AS "tokenVersion", demo, visitante';
const LIMITE_VISITANTES = 20;

export const listarUsuarios = () => consultar<Usuario>(`SELECT ${COLUNAS} FROM usuarios ORDER BY id`);

export async function buscarPorId(id: number) {
  const [usuario] = await consultar<Usuario>(`SELECT ${COLUNAS} FROM usuarios WHERE id = $1`, [id]);
  return usuario;
}

export async function buscarPorEmail(email: string) {
  const [usuario] = await consultar<Usuario>(`SELECT ${COLUNAS} FROM usuarios WHERE email = $1`, [email]);
  return usuario;
}

export async function buscarDemo() {
  const [usuario] = await consultar<Usuario>(`SELECT ${COLUNAS} FROM usuarios WHERE demo LIMIT 1`);
  return usuario;
}

// Devolve undefined quando o e-mail já está em uso.
export async function inserirUsuario(dados: NovoUsuario) {
  const [usuario] = await consultar<Usuario>(
    `INSERT INTO usuarios (nome, email, senha, role, demo, visitante)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (email) DO NOTHING
     RETURNING ${COLUNAS}`,
    [dados.nome, dados.email, dados.senha, dados.role, dados.demo ?? false, dados.visitante ?? false],
  );

  // Guarda só as contas de visitantes mais recentes, para o banco não crescer sem parar.
  if (usuario?.visitante) {
    await consultar(
      `DELETE FROM usuarios WHERE visitante AND id NOT IN
         (SELECT id FROM usuarios WHERE visitante ORDER BY id DESC LIMIT $1)`,
      [LIMITE_VISITANTES],
    );
  }
  return usuario;
}

export async function alterarUsuario({ id, nome, email, role }: Pick<Usuario, 'id' | 'nome' | 'email' | 'role'>) {
  const [usuario] = await consultar<Usuario>(
    `UPDATE usuarios SET nome = $2, email = $3, role = $4 WHERE id = $1 RETURNING ${COLUNAS}`,
    [id, nome, email, role],
  );
  return usuario;
}

// Trocar a senha muda a versão do token, o que derruba as sessões antigas.
export const trocarSenha = (id: number, hash: string) =>
  consultar(
    `UPDATE usuarios SET senha = $2, token_version = token_version + 1,
       redefinicao_hash = NULL, redefinicao_expira = NULL WHERE id = $1`,
    [id, hash],
  );

export const guardarRedefinicao = (id: number, hash: string, expira: Date) =>
  consultar('UPDATE usuarios SET redefinicao_hash = $2, redefinicao_expira = $3 WHERE id = $1', [
    id,
    hash,
    expira,
  ]);

export async function buscarPorRedefinicao(hash: string) {
  const [usuario] = await consultar<Usuario>(
    `SELECT ${COLUNAS} FROM usuarios WHERE redefinicao_hash = $1 AND redefinicao_expira > now()`,
    [hash],
  );
  return usuario;
}

export const excluirUsuario = (id: number) => consultar('DELETE FROM usuarios WHERE id = $1', [id]);

// A conta de demonstração nunca muda. As contas de visitantes também não, no
// servidor publicado, para um visitante não mexer na conta de outro.
export const protegido = (usuario: Usuario) =>
  usuario.demo || (usuario.visitante && process.env.MODO_DESENVOLVIMENTO !== 'true');

export async function semearUsuarios() {
  const { ADMIN_SENHA, ADMIN_DEMO, MODO_DESENVOLVIMENTO } = process.env;
  const desenvolvimento = MODO_DESENVOLVIMENTO === 'true';
  const demonstracao = ADMIN_DEMO === 'true' || desenvolvimento;

  // Sem a demonstração, a conta dela não pode continuar no banco.
  if (!demonstracao) {
    await consultar('DELETE FROM usuarios WHERE demo');
    return;
  }

  // Usuários fictícios de exemplo. Em desenvolvimento entram com ADMIN_SENHA;
  // no servidor publicado, ninguém conhece a senha.
  if (!desenvolvimento || ADMIN_SENHA) {
    const senha = bcrypt.hashSync((desenvolvimento && ADMIN_SENHA) || randomUUID(), 10);
    await inserirUsuario({ nome: 'Ana Souza', email: 'ana.souza@agencia.exemplo', senha, role: Role.Atendente });
    await inserirUsuario({ nome: 'Bruno Lima', email: 'bruno.lima@agencia.exemplo', senha, role: Role.Atendente });
  }

  // Acesso de demonstração: qualquer visitante entra, sem senha.
  await inserirUsuario({
    nome: 'Visitante Demo',
    email: 'demo@agencia.exemplo',
    senha: bcrypt.hashSync(randomUUID(), 10), // ninguém conhece: a entrada é por /login/demo
    role: Role.Admin,
    demo: true,
  });
}
