import { Router } from 'express';

import { authMiddleware } from '../auth/auth.middleware';
import { sharedAddressesController } from './sharedAddresses.controller';

const sharedAddressesRoutes = Router();

sharedAddressesRoutes.post('/addresses/:id/share', authMiddleware, sharedAddressesController.create);
sharedAddressesRoutes.get('/shared/:token', sharedAddressesController.show);

export { sharedAddressesRoutes };
