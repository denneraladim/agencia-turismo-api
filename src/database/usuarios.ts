import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Role } from '../config/roles';
import { prisma } from './conexao';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
  role: Role;
  tokenVersion: number;
  demo: boolean;
  visitante: boolean;
}

type NovoUsuario = Pick<Usuario, 'nome' | 'email' | 'senha' | 'role'> &
  Partial<Pick<Usuario, 'demo' | 'visitante'>>;

const CAMPOS = {
  id: true,
  nome: true,
  email: true,
  senha: true,
  role: true,
  tokenVersion: true,
  demo: true,
  visitante: true,
} as const;
const LIMITE_VISITANTES = 20;

const comoUsuario = <T extends { role: number }>(registro: T) => ({ ...registro, role: registro.role as Role });
const talvez = <T extends { role: number }>(registro: T | null | undefined) =>
  registro ? comoUsuario(registro) : undefined;

export const listarUsuarios = async () =>
  (await prisma.usuario.findMany({ select: CAMPOS, orderBy: { id: 'asc' } })).map(comoUsuario);

export const buscarPorId = async (id: number) =>
  talvez(await prisma.usuario.findUnique({ where: { id }, select: CAMPOS }));

export const buscarPorEmail = async (email: string) =>
  talvez(await prisma.usuario.findUnique({ where: { email }, select: CAMPOS }));

export const buscarDemo = async () =>
  talvez(await prisma.usuario.findFirst({ where: { demo: true }, select: CAMPOS }));

export async function inserirUsuario(dados: NovoUsuario) {
  const [usuario] = await prisma.usuario.createManyAndReturn({
    data: [dados],
    skipDuplicates: true,
    select: CAMPOS,
  });

  if (usuario?.visitante) {
    const [excedente] = await prisma.usuario.findMany({
      where: { visitante: true },
      orderBy: { id: 'desc' },
      skip: LIMITE_VISITANTES,
      take: 1,
      select: { id: true },
    });
    if (excedente) {
      await prisma.usuario.deleteMany({ where: { visitante: true, id: { lte: excedente.id } } });
    }
  }
  return talvez(usuario);
}

export const inserirComTeto = (dados: NovoUsuario, teto: number) =>
  prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(1)`;
      if ((await tx.usuario.count({ where: { demo: false, visitante: false } })) >= teto) return 'cheio' as const;
      const [usuario] = await tx.usuario.createManyAndReturn({ data: [dados], skipDuplicates: true, select: CAMPOS });
      return talvez(usuario);
    },
    { maxWait: 15_000, timeout: 15_000 },
  );

export async function alterarUsuario({ id, nome, email, role }: Pick<Usuario, 'id' | 'nome' | 'email' | 'role'>) {
  const [usuario] = await prisma.usuario.updateManyAndReturn({
    where: { id },
    data: { nome, email, role },
    select: CAMPOS,
  });
  return talvez(usuario);
}

export const trocarSenha = (id: number, hash: string) =>
  prisma.usuario.updateMany({
    where: { id },
    data: { senha: hash, tokenVersion: { increment: 1 }, redefinicaoHash: null, redefinicaoExpira: null },
  });

export const guardarRedefinicao = (id: number, hash: string, expira: Date) =>
  prisma.usuario.updateMany({ where: { id }, data: { redefinicaoHash: hash, redefinicaoExpira: expira } });

export const buscarPorRedefinicao = async (hash: string) =>
  talvez(
    await prisma.usuario.findFirst({
      where: { redefinicaoHash: hash, redefinicaoExpira: { gt: new Date() } },
      select: CAMPOS,
    }),
  );

export const excluirUsuario = (id: number) => prisma.usuario.deleteMany({ where: { id } });

export const protegido = (usuario: Usuario) =>
  usuario.demo || (usuario.visitante && process.env.MODO_DESENVOLVIMENTO !== 'true');

export async function semearUsuarios() {
  const { ADMIN_SENHA, ADMIN_DEMO, MODO_DESENVOLVIMENTO } = process.env;
  const desenvolvimento = MODO_DESENVOLVIMENTO === 'true';
  const demonstracao = ADMIN_DEMO === 'true' || desenvolvimento;

  if (!demonstracao) {
    await prisma.usuario.deleteMany({ where: { demo: true } });
    return;
  }

  if (!desenvolvimento) {
    await prisma.usuario.updateMany({
      where: { role: Role.Admin, demo: false },
      data: { role: Role.Atendente, tokenVersion: { increment: 1 } },
    });
  }

  if (!desenvolvimento || ADMIN_SENHA) {
    const senha = bcrypt.hashSync((desenvolvimento && ADMIN_SENHA) || randomUUID(), 10);
    await inserirUsuario({ nome: 'Ana Souza', email: 'ana.souza@agencia.exemplo', senha, role: Role.Atendente });
    await inserirUsuario({ nome: 'Bruno Lima', email: 'bruno.lima@agencia.exemplo', senha, role: Role.Atendente });
  }

  await inserirUsuario({
    nome: 'Visitante Demo',
    email: 'demo@agencia.exemplo',
    senha: bcrypt.hashSync(randomUUID(), 10),
    role: Role.Admin,
    demo: true,
  });
}
