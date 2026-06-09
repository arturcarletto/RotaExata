import { Router } from 'express';

import { usersController } from './users.controller';

const usersRoutes = Router();

usersRoutes.post('/user', usersController.create);

export { usersRoutes };
