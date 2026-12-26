import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // Sem env() do Prisma: assim o "prisma generate" roda mesmo sem o banco configurado.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
