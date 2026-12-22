import type { UserPayload } from '@/modules/auth/strategies/jwt.strategy';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<{ user: UserPayload }>();

    return request.user;
  },
);
