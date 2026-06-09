import type { User } from '@prisma/client';

import { prisma } from '../../infra/database/prisma';

type CreateUserData = {
  name: string;
  email: string;
  passwordHash: string;
};

class UsersRepository {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  create(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data,
    });
  }
}

export const usersRepository = new UsersRepository();
