import jwt from 'jsonwebtoken';

import { createAddress, createAuthenticatedUser } from '../helpers/authFactory';
import { cleanDatabase, disconnectDatabase } from '../helpers/testDatabase';
import { testApp } from '../helpers/testApp';

function getShareTokenFromUrl(url: string): string {
  const token = url.split('/shared/')[1];

  if (!token) {
    throw new Error('Share URL did not contain token.');
  }

  return token;
}

function getShareSecret(): string {
  const secret = process.env.JWT_SHARE_SECRET;

  if (!secret) {
    throw new Error('JWT_SHARE_SECRET must be defined for tests.');
  }

  return secret;
}

describe('Shared addresses', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('should generate a temporary link for an owned address', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken);

    const response = await testApp()
      .post(`/addresses/${address.id}/share`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .send({
        expiresInSeconds: 900,
      })
      .expect(201);

    expect(response.body).toEqual({
      url: expect.stringContaining('/shared/'),
      expiresInSeconds: 900,
    });
  });

  it('should not generate a link for another user address', async () => {
    const owner = await createAuthenticatedUser();
    const otherUser = await createAuthenticatedUser();
    const address = await createAddress(owner.accessToken);

    const response = await testApp()
      .post(`/addresses/${address.id}/share`)
      .set('Authorization', `Bearer ${otherUser.accessToken}`)
      .send({
        expiresInSeconds: 900,
      })
      .expect(404);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'ADDRESS_NOT_FOUND',
      }),
    );
  });

  it('should return shared address without authentication', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken, { title: 'Casa compartilhada' });
    const shareResponse = await testApp()
      .post(`/addresses/${address.id}/share`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .send({
        expiresInSeconds: 900,
      })
      .expect(201);
    const token = getShareTokenFromUrl((shareResponse.body as { url: string }).url);

    const response = await testApp().get(`/shared/${token}`).expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: address.id,
        title: 'Casa compartilhada',
      }),
    );
    expect(response.body).not.toHaveProperty('userId');
  });

  it('should reject invalid shared token', async () => {
    const response = await testApp().get('/shared/invalid-token').expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_SHARE_TOKEN',
      }),
    );
  });

  it('should reject expired shared token', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken);
    const token = jwt.sign(
      {
        addressId: address.id,
        ownerId: auth.user.id,
        purpose: 'address-share',
      },
      getShareSecret(),
      {
        expiresIn: -1,
      },
    );

    const response = await testApp().get(`/shared/${token}`).expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_SHARE_TOKEN',
      }),
    );
  });

  it('should reject token with incorrect purpose', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken);
    const token = jwt.sign(
      {
        addressId: address.id,
        ownerId: auth.user.id,
        purpose: 'access-token',
      },
      getShareSecret(),
      {
        expiresIn: 900,
      },
    );

    const response = await testApp().get(`/shared/${token}`).expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_SHARE_TOKEN',
      }),
    );
  });
});
