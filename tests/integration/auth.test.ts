import { cleanDatabase, disconnectDatabase } from '../helpers/testDatabase';
import { createAuthenticatedUser, makeUserInput } from '../helpers/authFactory';
import { testApp } from '../helpers/testApp';

describe('Authentication', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('should authenticate with valid credentials', async () => {
    const input = makeUserInput();

    await testApp().post('/user').send(input).expect(201);

    await testApp()
      .post('/login')
      .send({
        email: input.email,
        password: input.password,
      })
      .expect(200);
  });

  it('should return accessToken', async () => {
    const input = makeUserInput();

    await testApp().post('/user').send(input).expect(201);

    const response = await testApp()
      .post('/login')
      .send({
        email: input.email,
        password: input.password,
      })
      .expect(200);

    expect(response.body).toEqual({
      accessToken: expect.any(String),
    });
  });

  it('should reject invalid password', async () => {
    const input = makeUserInput();

    await testApp().post('/user').send(input).expect(201);

    const response = await testApp()
      .post('/login')
      .send({
        email: input.email,
        password: 'wrong-password',
      })
      .expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_CREDENTIALS',
      }),
    );
  });

  it('should reject non-existent user', async () => {
    const response = await testApp()
      .post('/login')
      .send({
        email: 'missing@email.com',
        password: '123456',
      })
      .expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_CREDENTIALS',
      }),
    );
  });

  it('should block protected route without token', async () => {
    const response = await testApp().get('/addresses').expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'AUTH_TOKEN_MISSING',
      }),
    );
  });

  it('should block protected route with invalid token', async () => {
    const response = await testApp()
      .get('/addresses')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'INVALID_TOKEN',
      }),
    );
  });

  it('should allow protected route with valid token', async () => {
    const auth = await createAuthenticatedUser();

    const response = await testApp()
      .get('/addresses')
      .set('Authorization', `Bearer ${auth.accessToken}`)
      .expect(200);

    expect(response.body).toEqual([]);
  });
});
