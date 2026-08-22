export type ApprovalStatus = 'requested' | 'approved' | 'rejected' | 'expired';

export interface ApprovalRecord {
  id: string;
  workspaceId: string;
  runId: string;
  status: ApprovalStatus;
  requestedBy: string;
  expiresAt: Date | null;
  decidedBy: string | null;
  decisionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApprovalListItem extends ApprovalRecord {
  capabilityName?: string;
  capabilityDescription?: string;
}

export interface ApprovalTransition {
  from: ApprovalStatus;
  to: ApprovalStatus;
  decidedBy: string;
  decisionReason: string;
}
