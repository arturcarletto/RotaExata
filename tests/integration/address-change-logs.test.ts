import { AddressChangeOperation } from '@prisma/client';

import { createAddress, createAuthenticatedUser } from '../helpers/authFactory';
import { cleanDatabase, disconnectDatabase, prisma } from '../helpers/testDatabase';
import { testApp } from '../helpers/testApp';

describe('Address change logs', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('should create an UPDATE log with user, beforeData, afterData and changedFields', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken, { title: 'Casa antiga', number: '123' });

    await testApp()
      .put(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .send({
        title: 'Casa nova',
        number: '456',
      })
      .expect(200);

    const logs = await prisma.addressChangeLog.findMany();

    expect(logs).toHaveLength(1);
    expect(logs[0]).toEqual(
      expect.objectContaining({
        userId: auth.user.id,
        addressId: address.id,
        operation: AddressChangeOperation.UPDATE,
      }),
    );
    expect(logs[0]?.beforeData).toEqual(
      expect.objectContaining({
        id: address.id,
        title: 'Casa antiga',
        number: '123',
      }),
    );
    expect(logs[0]?.afterData).toEqual(
      expect.objectContaining({
        id: address.id,
        title: 'Casa nova',
        number: '456',
      }),
    );
    expect(logs[0]?.changedFields).toEqual(
      expect.objectContaining({
        title: {
          before: 'Casa antiga',
          after: 'Casa nova',
        },
        number: {
          before: '123',
          after: '456',
        },
      }),
    );
  });

  it('should create a DELETE log preserving deleted address snapshot', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken, { title: 'Casa deletada' });

    await testApp()
      .delete(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(204);

    const deletedAddress = await prisma.address.findUnique({
      where: {
        id: address.id,
      },
    });
    const logs = await prisma.addressChangeLog.findMany();

    expect(deletedAddress).toBeNull();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toEqual(
      expect.objectContaining({
        userId: auth.user.id,
        addressId: address.id,
        operation: AddressChangeOperation.DELETE,
        afterData: null,
        changedFields: null,
      }),
    );
    expect(logs[0]?.beforeData).toEqual(
      expect.objectContaining({
        id: address.id,
        title: 'Casa deletada',
      }),
    );
  });
});
