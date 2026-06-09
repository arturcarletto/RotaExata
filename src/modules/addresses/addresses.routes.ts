import { Router } from 'express';

import { authMiddleware } from '../auth/auth.middleware';
import { addressesController } from './addresses.controller';

const addressesRoutes = Router();

addressesRoutes.post('/addresses', authMiddleware, addressesController.create);
addressesRoutes.get('/addresses', authMiddleware, addressesController.list);
addressesRoutes.put('/addresses/:id', authMiddleware, addressesController.update);
addressesRoutes.delete('/addresses/:id', authMiddleware, addressesController.delete);

export { addressesRoutes };
