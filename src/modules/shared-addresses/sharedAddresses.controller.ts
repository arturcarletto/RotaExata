import type { NextFunction, Request, Response } from 'express';

import { getAuthenticatedRequest } from '../auth/auth.middleware';
import {
  createSharedAddressParamsSchema,
  createSharedAddressSchema,
  getSharedAddressParamsSchema,
} from './sharedAddresses.schemas';
import { sharedAddressesService } from './sharedAddresses.service';

class SharedAddressesController {
  create = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const authenticatedRequest = getAuthenticatedRequest(request);
      const { id } = createSharedAddressParamsSchema.parse(request.params);
      const data = createSharedAddressSchema.parse(request.body);
      const result = await sharedAddressesService.createShareUrl(
        authenticatedRequest.authenticatedUser.id,
        id,
        data,
      );

      response.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  show = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const { token } = getSharedAddressParamsSchema.parse(request.params);
      const address = await sharedAddressesService.getSharedAddress(token);

      response.status(200).json(address);
    } catch (error) {
      next(error);
    }
  };
}

export const sharedAddressesController = new SharedAddressesController();
