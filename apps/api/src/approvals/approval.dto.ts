import { z } from 'zod';

export const ApprovalStatusSchema = z.enum(['requested', 'approved', 'rejected', 'expired']);

export const GetApprovalByRunIdDtoSchema = z.object({
  runId: z.string().uuid('Invalid run ID format'),
});

export type GetApprovalByRunIdDto = z.infer<typeof GetApprovalByRunIdDtoSchema>;

export const ListPendingApprovalsDtoSchema = z.object({
  page: z.number().int().min(0).default(0),
  limit: z.number().int().min(1).max(100).default(20),
  status: ApprovalStatusSchema.optional(),
});

export type ListPendingApprovalsDto = z.infer<typeof ListPendingApprovalsDtoSchema>;

export const UpdateApprovalStatusDtoSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reason: z.string().min(1).max(500),
});

export type UpdateApprovalStatusDto = z.infer<typeof UpdateApprovalStatusDtoSchema>;

export const ApprovalResponseSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  runId: z.string().uuid(),
  status: ApprovalStatusSchema,
  requestedBy: z.string().uuid(),
  decidedBy: z.string().uuid().nullable(),
  decisionReason: z.string().nullable(),
  expiresAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ApprovalResponse = z.infer<typeof ApprovalResponseSchema>;

export const ApprovalListResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(ApprovalResponseSchema),
  meta: z.object({
    total: z.number().int(),
    page: z.number().int(),
    limit: z.number().int(),
  }),
  correlationId: z.string(),
});

export type ApprovalListResponse = z.infer<typeof ApprovalListResponseSchema>;

export const ApprovalDetailResponseSchema = z.object({
  success: z.boolean(),
  data: ApprovalResponseSchema,
  correlationId: z.string(),
});

export type ApprovalDetailResponse = z.infer<typeof ApprovalDetailResponseSchema>;
