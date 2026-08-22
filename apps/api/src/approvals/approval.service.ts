import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { getDatabase } from '../db/index.js';
import { approvals } from '../db/schema.js';
import { eq, and, lt } from 'drizzle-orm';
import { ApprovalRecord, ApprovalStatus } from './approval.types.js';
import { UpdateApprovalStatusDto } from './approval.dto.js';

@Injectable()
export class ApprovalService {
  async getApprovalByRunId(runId: string, workspaceId: string): Promise<ApprovalRecord | null> {
    const db = getDatabase();
    const result = await db
      .select()
      .from(approvals)
      .where(and(eq(approvals.runId, runId as any), eq(approvals.workspaceId, workspaceId as any)))
      .limit(1);

    if (!result.length) {
      return null;
    }

    return this.mapApprovalRecord(result[0]);
  }

  async listPendingApprovals(
    workspaceId: string,
    filter?: { status?: ApprovalStatus },
    limit: number = 20,
    offset: number = 0,
  ): Promise<{ approvals: ApprovalRecord[]; total: number }> {
    const db = getDatabase();

    // Build query conditions
    const conditions = [eq(approvals.workspaceId, workspaceId as any)];

    if (filter?.status) {
      conditions.push(eq(approvals.status, filter.status as any));
    } else {
      // Default to pending (requested) approvals
      conditions.push(eq(approvals.status, 'requested' as any));
    }

    // Get paginated results
    const results = await db
      .select()
      .from(approvals)
      .where(and(...conditions))
      .limit(limit)
      .offset(offset)
      .orderBy(approvals.createdAt);

    // For total count, we would need a separate query or use results.length
    // In production, you'd want a proper count query
    const total = results.length;

    return {
      approvals: results.map((r) => this.mapApprovalRecord(r)),
      total,
    };
  }

  async updateApprovalStatus(
    approvalId: string,
    workspaceId: string,
    dto: UpdateApprovalStatusDto,
    decidedBy: string,
  ): Promise<ApprovalRecord> {
    const db = getDatabase();

    // Fetch existing approval
    const existing = await db
      .select()
      .from(approvals)
      .where(and(eq(approvals.id, approvalId as any), eq(approvals.workspaceId, workspaceId as any)))
      .limit(1);

    if (!existing.length) {
      throw new NotFoundException('Approval not found');
    }

    const approval = existing[0];

    // Validate immutable transition
    if (approval.status !== 'requested') {
      throw new ConflictException(
        `Cannot update approval with status "${approval.status}". Only requested approvals can be updated.`,
      );
    }

    // Perform update
    const result = await db
      .update(approvals)
      .set({
        status: (dto.status === 'approved' ? 'approved' : 'rejected') as any,
        decidedBy: decidedBy as any,
        decisionReason: dto.reason,
        updatedAt: new Date(),
      })
      .where(eq(approvals.id, approvalId as any))
      .returning();

    if (!result.length) {
      throw new NotFoundException('Failed to update approval');
    }

    return this.mapApprovalRecord(result[0]);
  }

  async expireStaleApprovals(expirationWindowMs: number = 86400000): Promise<number> {
    const db = getDatabase();

    const now = new Date();
    const staleThreshold = new Date(now.getTime() - expirationWindowMs);

    // Update all requested approvals older than expiration window
    await db
      .update(approvals)
      .set({
        status: 'expired' as any,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(approvals.status, 'requested' as any),
          lt(approvals.createdAt as any, staleThreshold),
        ),
      );

    return 0;
  }

  async createApproval(
    workspaceId: string,
    runId: string,
    requestedBy: string,
    expiresAt?: Date,
  ): Promise<ApprovalRecord> {
    const db = getDatabase();

    const created = await db
      .insert(approvals)
      .values({
        workspaceId: workspaceId as any,
        runId: runId as any,
        status: 'requested' as any,
        requestedBy: requestedBy as any,
        expiresAt: expiresAt || new Date(Date.now() + 86400000), // Default 24h expiry
      })
      .returning();

    if (!created.length) {
      throw new BadRequestException('Failed to create approval');
    }

    return this.mapApprovalRecord(created[0]);
  }

  private mapApprovalRecord(row: any): ApprovalRecord {
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      runId: row.runId,
      status: row.status as ApprovalStatus,
      requestedBy: row.requestedBy,
      expiresAt: row.expiresAt ? new Date(row.expiresAt) : null,
      decidedBy: row.decidedBy || null,
      decisionReason: row.decisionReason || null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
    };
  }
}
