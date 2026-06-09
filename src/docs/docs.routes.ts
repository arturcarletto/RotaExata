import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';

import { openApiDocument } from './openapi';

const docsRoutes = Router();

docsRoutes.get('/docs.json', (_request, response) => {
  response.status(200).json(openApiDocument);
});

docsRoutes.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: 'RotaExata API Docs',
    swaggerOptions: {
      persistAuthorization: true,
    },
  }),
);

export { docsRoutes };
