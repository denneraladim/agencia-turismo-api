import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['test/**/*.test.ts'],
    env: {
      DATABASE_URL: 'postgresql://teste:teste@127.0.0.1:1/teste',
      JWT_SECRET: 'segredo-de-teste',
    },
    restoreMocks: true,
    mockReset: true,
    unstubEnvs: true,
  },
});
