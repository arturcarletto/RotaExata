import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { docsRoutes } from './docs/docs.routes';
import { addressesRoutes } from './modules/addresses/addresses.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { sharedAddressesRoutes } from './modules/shared-addresses/sharedAddresses.routes';
import { usersRoutes } from './modules/users/users.routes';
import { errorHandler } from './shared/middlewares/errorHandler';

const app = express();

const corsOrigin = env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'script-src': ["'self'", "'unsafe-inline'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:', 'validator.swagger.io'],
      },
    },
  }),
);
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use(docsRoutes);
app.use(usersRoutes);
app.use(authRoutes);
app.use(addressesRoutes);
app.use(sharedAddressesRoutes);

app.use(errorHandler);

export { app };
