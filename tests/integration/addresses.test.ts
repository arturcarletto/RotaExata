import { cleanDatabase, disconnectDatabase } from '../helpers/testDatabase';
import { createAddress, createAuthenticatedUser, makeAddressInput } from '../helpers/authFactory';
import { testApp } from '../helpers/testApp';

describe('Addresses', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('should create an authenticated address', async () => {
    const auth = await createAuthenticatedUser();
    const input = makeAddressInput();

    const response = await testApp()
      .post('/addresses')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .send(input)
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        userId: auth.user.id,
        title: input.title,
        city: input.city,
      }),
    );
  });

  it('should not create an address without authentication', async () => {
    await testApp().post('/addresses').send(makeAddressInput()).expect(401);
  });

  it('should list only addresses from authenticated user', async () => {
    const firstUser = await createAuthenticatedUser();
    const secondUser = await createAuthenticatedUser();
    const firstAddress = await createAddress(firstUser.accessToken, { title: 'Casa do usuário 1' });

    await createAddress(secondUser.accessToken, { title: 'Casa do usuário 2' });

    const response = await testApp()
      .get('/addresses')
      .set('Authorization', `Bearer ${firstUser.accessToken}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toEqual(expect.objectContaining({ id: firstAddress.id }));
  });

  it('should search addresses by keyword', async () => {
    const auth = await createAuthenticatedUser();

    await createAddress(auth.accessToken, { city: 'Joinville', title: 'Casa' });
    await createAddress(auth.accessToken, { city: 'Curitiba', title: 'Apartamento' });

    const response = await testApp()
      .get('/addresses?search=joinville')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toEqual(expect.objectContaining({ city: 'Joinville' }));
  });

  it('should search addresses by number and complement', async () => {
    const auth = await createAuthenticatedUser();

    const address = await createAddress(auth.accessToken, {
      number: '987',
      complement: 'Bloco Azul',
    });

    const numberResponse = await testApp()
      .get('/addresses?search=987')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(200);
    const complementResponse = await testApp()
      .get('/addresses?search=azul')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(200);

    expect(numberResponse.body).toHaveLength(1);
    expect(numberResponse.body[0]).toEqual(expect.objectContaining({ id: address.id }));
    expect(complementResponse.body).toHaveLength(1);
    expect(complementResponse.body[0]).toEqual(expect.objectContaining({ id: address.id }));
  });

  it('should update an address owned by authenticated user', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken);

    const response = await testApp()
      .put(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .send({
        title: 'Casa atualizada',
      })
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: address.id,
        title: 'Casa atualizada',
      }),
    );
  });

  it('should not update an address from another user', async () => {
    const owner = await createAuthenticatedUser();
    const otherUser = await createAuthenticatedUser();
    const address = await createAddress(owner.accessToken);

    const response = await testApp()
      .put(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${otherUser.accessToken}`)
      .send({
        title: 'Tentativa inválida',
      })
      .expect(404);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'ADDRESS_NOT_FOUND',
      }),
    );
  });

  it('should delete an address owned by authenticated user', async () => {
    const auth = await createAuthenticatedUser();
    const address = await createAddress(auth.accessToken);

    await testApp()
      .delete(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(204);

    const response = await testApp()
      .get('/addresses')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('should not delete an address from another user', async () => {
    const owner = await createAuthenticatedUser();
    const otherUser = await createAuthenticatedUser();
    const address = await createAddress(owner.accessToken);

    const response = await testApp()
      .delete(`/addresses/${address.id}`)
      .set('Authorization', `Bearer ${otherUser.accessToken}`)
      .expect(404);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'ADDRESS_NOT_FOUND',
      }),
    );

    const ownerAddresses = await testApp()
      .get('/addresses')
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .expect(200);

    expect(ownerAddresses.body).toHaveLength(1);
  });
});
