import type { AddressChangeLog } from '@prisma/client';

import { prisma, type DatabaseClient } from '../../infra/database/prisma';
import type { CreateAddressChangeLogData } from './addressChangeLogs.types';

class AddressChangeLogsRepository {
  create(
    data: CreateAddressChangeLogData,
    client: DatabaseClient = prisma,
  ): Promise<AddressChangeLog> {
    return client.addressChangeLog.create({
      data,
    });
  }
}

export const addressChangeLogsRepository = new AddressChangeLogsRepository();
