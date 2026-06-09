import { AppError } from '../../shared/errors/AppError';
import { signAccessToken } from '../../shared/utils/jwt';
import { comparePassword } from '../../shared/utils/password';
import { usersRepository } from '../users/users.repository';
import type { LoginInput } from './auth.schemas';

type LoginResponse = {
  accessToken: string;
};

class AuthService {
  async login(data: LoginInput): Promise<LoginResponse> {
    const user = await usersRepository.findByEmail(data.email);

    if (!user) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await comparePassword(data.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    return {
      accessToken: signAccessToken({ userId: user.id }),
    };
  }
}

export const authService = new AuthService();
