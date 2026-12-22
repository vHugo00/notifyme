import type { PrismaService } from '@/common/prisma/prisma.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { Prisma } from 'generated/prisma';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const user = { create: jest.fn(), findUnique: jest.fn() };
  const service = new AuthService(
    { user } as unknown as PrismaService,
    new JwtService({ secret: 'test' }),
  );

  beforeEach(() => jest.resetAllMocks());

  it('should store a hashed password', async () => {
    await service.register({
      name: 'John Doe',
      email: 'john@example.com',
      password: '123456',
    });

    const [[{ data }]] = user.create.mock.calls as [
      [{ data: { password: string } }],
    ];

    expect(data.password).not.toBe('123456');
    await expect(compare('123456', data.password)).resolves.toBe(true);
  });

  it('should not register the same e-mail twice', async () => {
    user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.register({
        name: 'John Doe',
        email: 'john@example.com',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should return an access token for valid credentials', async () => {
    user.findUnique.mockResolvedValue({
      id: 'user-1',
      password: await hash('123456', 4),
    });

    const result = await service.login({
      email: 'john@example.com',
      password: '123456',
    });

    expect(result.access_token).toEqual(expect.any(String));
  });

  it('should reject a wrong password', async () => {
    user.findUnique.mockResolvedValue({
      id: 'user-1',
      password: await hash('123456', 4),
    });

    await expect(
      service.login({ email: 'john@example.com', password: 'wrong-password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should reject an unknown e-mail', async () => {
    user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({ email: 'john@example.com', password: '123456' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
