import type { NextFunction, Request, Response } from 'express';

import { loginSchema } from './auth.schemas';
import { authService } from './auth.service';

class AuthController {
  login = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const data = loginSchema.parse(request.body);
      const result = await authService.login(data);

      response.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
