import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { validate as validateUUID } from 'uuid';
import { getDatabase } from '../db/index.js';
import { eq, and } from 'drizzle-orm';
import { memberships } from '../db/schema.js';
import { JwtPayload } from '../types/auth.js';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: JwtPayload = request.user;
    const workspaceId = request.params.workspaceId || request.query.workspaceId || request.body?.workspaceId;

    if (!workspaceId) {
      throw new ForbiddenException('Workspace ID is required');
    }

    // Validate workspace ID is valid UUID
    if (!validateUUID(workspaceId)) {
      throw new BadRequestException('Invalid workspace ID format');
    }

    // Validate user ID exists (should always be true from JWT validation)
    if (!validateUUID(user.sub)) {
      throw new ForbiddenException('Invalid user ID in token');
    }

    const db = getDatabase();
    const membership = await db
      .select()
      .from(memberships)
      .where(and(eq(memberships.userId, user.sub), eq(memberships.workspaceId, workspaceId)))
      .limit(1);

    if (!membership.length) {
      throw new ForbiddenException('User does not have access to this workspace');
    }

    request.workspaceId = workspaceId;
    return true;
  }
}
