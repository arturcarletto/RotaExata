import { randomUUID } from 'node:crypto';

import { testApp } from './testApp';

export type UserInput = {
  name: string;
  email: string;
  password: string;
};

export type CreatedUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type AuthenticatedUser = {
  user: CreatedUser;
  password: string;
  accessToken: string;
};

export type AddressInput = {
  title: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
};

export type AddressResponse = AddressInput & {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export function makeUserInput(overrides: Partial<UserInput> = {}): UserInput {
  const suffix = randomUUID();

  return {
    name: 'Artur Carletto',
    email: `artur-${suffix}@email.com`,
    password: '123456',
    ...overrides,
  };
}

export async function createUser(overrides: Partial<UserInput> = {}): Promise<CreatedUser> {
  const response = await testApp().post('/user').send(makeUserInput(overrides)).expect(201);

  return response.body as CreatedUser;
}

export async function createAuthenticatedUser(
  overrides: Partial<UserInput> = {},
): Promise<AuthenticatedUser> {
  const input = makeUserInput(overrides);
  const userResponse = await testApp().post('/user').send(input).expect(201);
  const loginResponse = await testApp()
    .post('/login')
    .send({
      email: input.email,
      password: input.password,
    })
    .expect(200);

  return {
    user: userResponse.body as CreatedUser,
    password: input.password,
    accessToken: (loginResponse.body as { accessToken: string }).accessToken,
  };
}

export function makeAddressInput(overrides: Partial<AddressInput> = {}): AddressInput {
  return {
    title: 'Casa',
    zipCode: '89200000',
    street: 'Rua Exemplo',
    number: '123',
    complement: 'Apartamento 401',
    neighborhood: 'Centro',
    city: 'Joinville',
    state: 'SC',
    country: 'Brasil',
    ...overrides,
  };
}

export async function createAddress(
  accessToken: string,
  overrides: Partial<AddressInput> = {},
): Promise<AddressResponse> {
  const response = await testApp()
    .post('/addresses')
    .set('Authorization', `Bearer ${accessToken}`)
    .send(makeAddressInput(overrides))
    .expect(201);

  return response.body as AddressResponse;
}
