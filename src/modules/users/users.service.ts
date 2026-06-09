import { Prisma } from '@prisma/client';

import { AppError } from '../../shared/errors/AppError';
import { hashPassword } from '../../shared/utils/password';
import type { CreateUserInput } from './users.schemas';
import { usersRepository } from './users.repository';

type CreatedUserResponse = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};

class UsersService {
  async create(data: CreateUserInput): Promise<CreatedUserResponse> {
    const userAlreadyExists = await usersRepository.findByEmail(data.email);

    if (userAlreadyExists) {
      throw new AppError('Email already in use', 409, 'EMAIL_ALREADY_IN_USE');
    }

    const passwordHash = await hashPassword(data.password);

    try {
      const user = await usersRepository.create({
        name: data.name,
        email: data.email,
        passwordHash,
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new AppError('Email already in use', 409, 'EMAIL_ALREADY_IN_USE');
      }

      throw error;
    }
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
  }
}

export const usersService = new UsersService();
