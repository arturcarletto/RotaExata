import type { NextFunction, Request, Response } from 'express';

import { getAuthenticatedRequest } from '../auth/auth.middleware';
import {
  addressParamsSchema,
  createAddressSchema,
  listAddressesQuerySchema,
  updateAddressSchema,
} from './addresses.schemas';
import { addressesService } from './addresses.service';

class AddressesController {
  create = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const authenticatedRequest = getAuthenticatedRequest(request);
      const data = createAddressSchema.parse(request.body);
      const address = await addressesService.create(authenticatedRequest.authenticatedUser.id, data);

      response.status(201).json(address);
    } catch (error) {
      next(error);
    }
  };

  list = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const authenticatedRequest = getAuthenticatedRequest(request);
      const query = listAddressesQuerySchema.parse(request.query);
      const addresses = await addressesService.list(authenticatedRequest.authenticatedUser.id, query);

      response.status(200).json(addresses);
    } catch (error) {
      next(error);
    }
  };

  update = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const authenticatedRequest = getAuthenticatedRequest(request);
      const { id } = addressParamsSchema.parse(request.params);
      const data = updateAddressSchema.parse(request.body);
      const address = await addressesService.update(
        authenticatedRequest.authenticatedUser.id,
        id,
        data,
      );

      response.status(200).json(address);
    } catch (error) {
      next(error);
    }
  };

  delete = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const authenticatedRequest = getAuthenticatedRequest(request);
      const { id } = addressParamsSchema.parse(request.params);

      await addressesService.delete(authenticatedRequest.authenticatedUser.id, id);

      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export const addressesController = new AddressesController();
