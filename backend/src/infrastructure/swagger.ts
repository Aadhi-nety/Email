import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import { Express } from 'express';
import path from 'path';

export function registerSwagger(app: Express) {
  const options = {
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Onebox API',
        version: '1.0.0'
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          }
        }
      },
      security: [{ bearerAuth: [] }]
    },
    apis: [
      path.join(process.cwd(), 'src/**/*.routes.ts').replace(/\\/g, '/'),
      path.join(process.cwd(), 'dist/**/*.routes.js').replace(/\\/g, '/')
    ]
  } as const;

  const spec = swaggerJSDoc(options);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
}


