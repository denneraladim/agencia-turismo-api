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
        '**Autenticação:** faça login em `POST /login`, copie o token da resposta ' +
        'e cole no botão Authorize. ' +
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
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export const setupSwagger = (app: Express) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
