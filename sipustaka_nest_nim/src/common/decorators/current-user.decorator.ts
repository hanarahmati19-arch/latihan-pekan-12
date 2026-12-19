import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { JwtPayload } from '../types/jwt-payload.type.js';

export interface RequestWithUser {
    user: JwtPayload;
}

export const CurrentUser = createParamDecorator(
    (_data: unknown, context: ExecutionContext): JwtPayload =>
        context.switchToHttp().getRequest<RequestWithUser>().user,
);
