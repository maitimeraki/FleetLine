import { pgTable, uuid, text, timestamp, jsonb, pgEnum, index } from 'drizzle-orm/pg-core';

// Enums
export const membershipRoleEnum = pgEnum('membership_role', ['admin', 'member']);
export const runStatusEnum = pgEnum('run_status', ['pending', 'approved', 'rejected', 'completed', 'failed']);
export const approvalStatusEnum = pgEnum('approval_status', ['requested', 'approved', 'rejected', 'expired']);
export const adapterTypeEnum = pgEnum('adapter_type', ['http', 'n8n', 'custom']);

// Workspaces (tenant container)
export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Users (Supabase Auth)
export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // Matches Supabase Auth user ID
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Memberships (workspace role assignments)
export const memberships = pgTable(
  'memberships',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    workspaceId: uuid('workspace_id').notNull(),
    role: membershipRoleEnum('role').notNull().default('member'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userWorkspaceIdx: index('membership_user_workspace_idx').on(table.userId, table.workspaceId),
  })
);

// Capabilities (registered workflows)
export const capabilities = pgTable(
  'capabilities',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    adapterType: adapterTypeEnum('adapter_type').notNull().default('http'),
    adapterConfig: jsonb('adapter_config').notNull(), // { url, auth, timeout }
    inputSchema: jsonb('input_schema').notNull(), // JSON Schema
    outputSchema: jsonb('output_schema').notNull(), // JSON Schema
    requiresApproval: text('requires_approval').notNull().default('false'), // Risk level
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdIdx: index('capability_workspace_idx').on(table.workspaceId),
  })
);

// Runs (execution records)
export const runs = pgTable(
  'runs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').notNull(),
    capabilityId: uuid('capability_id').notNull(),
    status: runStatusEnum('status').notNull().default('pending'),
    input: jsonb('input').notNull(),
    output: jsonb('output'),
    error: text('error'),
    correlationId: text('correlation_id').notNull(),
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdIdx: index('run_workspace_idx').on(table.workspaceId),
    correlationIdIdx: index('run_correlation_idx').on(table.correlationId),
  })
);

// Approvals (approval workflow)
export const approvals = pgTable(
  'approvals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').notNull(),
    runId: uuid('run_id').notNull(),
    status: approvalStatusEnum('status').notNull().default('requested'),
    requestedBy: uuid('requested_by').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    decidedBy: uuid('decided_by'),
    decisionReason: text('decision_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdIdx: index('approval_workspace_idx').on(table.workspaceId),
    runIdIdx: index('approval_run_idx').on(table.runId),
  })
);

// AuditEvents (immutable log)
export const auditEvents = pgTable(
  'audit_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').notNull(),
    resourceType: text('resource_type').notNull(), // capability, run, approval
    resourceId: uuid('resource_id').notNull(),
    action: text('action').notNull(), // create, update, invoke, approve, reject
    actor: uuid('actor').notNull(),
    changes: jsonb('changes'), // redacted request/response
    metadata: jsonb('metadata'), // latency, status, etc
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdIdx: index('audit_workspace_idx').on(table.workspaceId),
    resourceIdIdx: index('audit_resource_idx').on(table.resourceId),
  })
);
