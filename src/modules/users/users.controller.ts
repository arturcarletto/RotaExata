import type { NextFunction, Request, Response } from 'express';

import { createUserSchema } from './users.schemas';
import { usersService } from './users.service';

class UsersController {
  create = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const data = createUserSchema.parse(request.body);
      const user = await usersService.create(data);

      response.status(201).json(user);
    } catch (error) {
      next(error);
    }
  };
}

export const usersController = new UsersController();
