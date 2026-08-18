import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { JwtPayload } from '../types/auth.js';

export const User = createParamDecorator((data: unknown, ctx: ExecutionContext): JwtPayload => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});

export const Workspace = createParamDecorator((data: unknown, ctx: ExecutionContext): string => {
  const request = ctx.switchToHttp().getRequest();
  return request.params.workspaceId || request.query.workspaceId || request.body?.workspaceId;
});

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
