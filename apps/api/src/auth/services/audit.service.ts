import { Injectable, Logger } from '@nestjs/common';
import { getDatabase } from '../../db/index.js';
import { auditEvents } from '../../db/schema.js';

export interface AuditLogEntry {
  workspaceId: string;
  resourceType: 'auth' | 'capability' | 'run' | 'approval';
  resourceId?: string;
  action: string;
  actor: string;
  changes?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  async log(entry: AuditLogEntry): Promise<void> {
    try {
      const db = getDatabase();
      await db.insert(auditEvents).values({
        workspaceId: entry.workspaceId,
        resourceType: entry.resourceType,
        resourceId: entry.resourceId || undefined,
        action: entry.action,
        actor: entry.actor,
        changes: entry.changes ? JSON.stringify(entry.changes) : undefined,
        metadata: entry.metadata ? JSON.stringify(entry.metadata) : undefined,
      });
    } catch (error) {
      this.logger.error('Failed to log audit event', {
        entry,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async logAuthEvent(
    workspaceId: string,
    userId: string,
    action: 'login' | 'logout' | 'failed_login' | 'token_refresh',
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log({
      workspaceId,
      resourceType: 'auth',
      action,
      actor: userId,
      metadata,
    });
  }

  async logPermissionDenied(
    workspaceId: string,
    userId: string,
    resourceType: string,
    action: string,
    reason: string
  ): Promise<void> {
    await this.log({
      workspaceId,
      resourceType: 'auth',
      action: 'permission_denied',
      actor: userId,
      metadata: {
        attemptedResource: resourceType,
        attemptedAction: action,
        reason,
      },
    });
  }
}
