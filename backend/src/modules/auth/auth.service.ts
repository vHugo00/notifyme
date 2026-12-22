import { PrismaService } from '@/common/prisma/prisma.service';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { Prisma } from 'generated/prisma';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';

const PASSWORD_HASH_ROUNDS = 10;
const UNIQUE_CONSTRAINT_ERROR = 'P2002';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register({ name, email, password }: RegisterDto) {
    const passwordHash = await hash(password, PASSWORD_HASH_ROUNDS);

    try {
      return await this.prisma.user.create({
        data: { name, email, password: passwordHash },
        select: { name: true, email: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_CONSTRAINT_ERROR
      ) {
        throw new ConflictException(
          'User with same e-mail address already exists.',
        );
      }

      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !(await compare(password, user.password))) {
      throw new UnauthorizedException('User credentials do not match.');
    }

    return {
      access_token: await this.jwtService.signAsync({ sub: user.id }),
    };
  }
}
