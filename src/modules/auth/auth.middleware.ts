import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '../../shared/errors/AppError';
import { verifyAccessToken } from '../../shared/utils/jwt';

export type AuthenticatedUser = {
  id: string;
};

type RequestWithOptionalAuthenticatedUser = Request & {
  authenticatedUser?: AuthenticatedUser;
};

export type AuthenticatedRequest = Request & {
  authenticatedUser: AuthenticatedUser;
};

export const authMiddleware: RequestHandler = (
  request: Request,
  _response: Response,
  next: NextFunction,
): void => {
  const authorizationHeader = request.headers.authorization;

  if (!authorizationHeader) {
    next(new AppError('Authorization token is missing', 401, 'AUTH_TOKEN_MISSING'));
    return;
  }

  const [scheme, token] = authorizationHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    next(new AppError('Authorization token must use Bearer format', 401, 'INVALID_TOKEN_FORMAT'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);

    (request as RequestWithOptionalAuthenticatedUser).authenticatedUser = {
      id: payload.userId,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export function getAuthenticatedRequest(request: Request): AuthenticatedRequest {
  const authenticatedUser = (request as RequestWithOptionalAuthenticatedUser).authenticatedUser;

  if (!authenticatedUser) {
    throw new AppError('Authenticated request context is missing', 401, 'AUTH_CONTEXT_MISSING');
  }

  return request as AuthenticatedRequest;
}
