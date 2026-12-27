import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Agência de Turismo API',
      version: '1.0.0',
      description:
        'Documentação da API da Agência de Turismo.\n\n' +
        '**Autenticação:** faça login em `POST /login`. A API cria um cookie httpOnly ' +
        'e o navegador o envia nas próximas chamadas. ' +
        'Rotas protegidas respondem 401 sem login e 403 sem permissão.',
    },
    servers: [
      {
        url: '/',
        description: 'Servidor Local',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
      },
    },
    security: [
      {
        cookieAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export const setupSwagger = (app: Express) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
