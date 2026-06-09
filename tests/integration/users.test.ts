import { cleanDatabase, disconnectDatabase } from '../helpers/testDatabase';
import { makeUserInput } from '../helpers/authFactory';
import { testApp } from '../helpers/testApp';

describe('User registration', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('should create a user successfully', async () => {
    const input = makeUserInput();

    const response = await testApp().post('/user').send(input).expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: input.name,
        email: input.email,
        createdAt: expect.any(String),
      }),
    );
  });

  it('should not allow duplicated email', async () => {
    const input = makeUserInput();

    await testApp().post('/user').send(input).expect(201);

    const response = await testApp().post('/user').send(input).expect(409);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'EMAIL_ALREADY_IN_USE',
      }),
    );
  });

  it('should not return passwordHash', async () => {
    const response = await testApp().post('/user').send(makeUserInput()).expect(201);

    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('should validate invalid body', async () => {
    const response = await testApp()
      .post('/user')
      .send({
        name: '',
        email: 'invalid-email',
        password: '123',
      })
      .expect(400);

    expect(response.body.error).toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
      }),
    );
  });
});
