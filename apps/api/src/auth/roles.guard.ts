import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { validate as validateUUID } from 'uuid';
import { getDatabase } from '../db/index.js';
import { eq, and } from 'drizzle-orm';
import { memberships } from '../db/schema.js';
import { JwtPayload } from '../types/auth.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: JwtPayload = request.user;
    const workspaceId = request.params.workspaceId || request.query.workspaceId;

    if (!workspaceId) {
      throw new ForbiddenException('Workspace ID is required');
    }

    // Validate workspace ID is valid UUID
    if (!validateUUID(workspaceId)) {
      throw new BadRequestException('Invalid workspace ID format');
    }

    // Validate user ID exists
    if (!validateUUID(user.sub)) {
      throw new ForbiddenException('Invalid user ID in token');
    }

    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return true;
    }

    const db = getDatabase();
    const membership = await db
      .select()
      .from(memberships)
      .where(and(eq(memberships.userId, user.sub), eq(memberships.workspaceId, workspaceId)))
      .limit(1);

    if (!membership.length) {
      throw new ForbiddenException('User is not a member of this workspace');
    }

    const userRole = membership[0].role;
    if (!requiredRoles.includes(userRole)) {
      throw new ForbiddenException(`User role "${userRole}" does not have required roles: ${requiredRoles.join(', ')}`);
    }

    return true;
  }
}
