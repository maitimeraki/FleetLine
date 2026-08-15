// Relay Control Plane - Shared Contracts
// This package contains all Zod schemas, types, and OpenAPI definitions
// Single source of truth for all data contracts across web, api, worker, sdk, cli, and MCP

import { z } from 'zod'

// ============================================================================
// ENUMS - Define the contract values (no validation logic here)
// ============================================================================

export enum EnvironmentType {
  Dev = 'dev',
  Staging = 'staging',
  Prod = 'prod',
}

export enum RiskLevel {
  Read = 'read',
  Write = 'write',
  Dangerous = 'dangerous',
}

export enum RunStatus {
  Pending = 'pending',
  Approved = 'approved',
  Running = 'running',
  Succeeded = 'succeeded',
  Failed = 'failed',
  Rejected = 'rejected',
}

export enum ApprovalStatus {
  Requested = 'requested',
  Approved = 'approved',
  Rejected = 'rejected',
  Expired = 'expired',
}

export enum AdapterType {
  HTTP = 'http',
  N8n = 'n8n',
}

// ============================================================================
// UTILITY SCHEMAS - Reusable primitives
// ============================================================================

// UUID v4 validation
const UuidSchema = z
  .string()
  .uuid('Invalid UUID format')
  .describe('UUID v4 identifier')

// ISO 8601 timestamp
const IsoTimestampSchema = z
  .string()
  .datetime({ precision: 3 })
  .describe('ISO 8601 timestamp with millisecond precision')

// JSON object (any structure)
const JsonSchema = z
  .record(z.unknown())
  .describe('JSON object with arbitrary structure')

// JSON Schema object definition
const JsonSchemaDefinition = z
  .object({
    type: z.enum(['object', 'array', 'string', 'number', 'boolean', 'null']),
    properties: z.record(z.unknown()).optional(),
    required: z.array(z.string()).optional(),
    description: z.string().optional(),
  })
  .passthrough() // Allow additional fields for JSON Schema compatibility
  .describe('JSON Schema definition')

// ============================================================================
// CORE SCHEMAS - Main domain entities
// ============================================================================

export const CapabilitySchema = z.object({
  id: UuidSchema.describe('Capability unique identifier'),
  name: z
    .string()
    .min(1, 'Name required')
    .max(100, 'Name must be 100 characters or less')
    .describe('Capability name'),
  description: z.string().describe('Capability description'),
  owner: z.string().describe('Owner identifier (user or team)'),
  environment: z
    .enum(['dev', 'staging', 'prod'])
    .describe('Environment type'),
  risk_level: z
    .enum(['read', 'write', 'dangerous'])
    .describe('Risk classification'),
  adapter_type: z
    .enum(['http', 'n8n'])
    .describe('Adapter implementation type'),
  adapter_config: z
    .object({
      auth: z.record(z.unknown()).optional().describe('Authentication config'),
      url: z.string().url().optional().describe('Endpoint URL'),
    })
    .passthrough()
    .describe('Adapter-specific configuration'),
  input_schema: JsonSchemaDefinition.describe('Input schema validation'),
  output_schema: JsonSchemaDefinition.describe('Output schema validation'),
  version: z.string().describe('Semantic version'),
  status: z
    .enum(['active', 'draft', 'archived'])
    .describe('Capability status'),
  created_at: IsoTimestampSchema.describe('Creation timestamp'),
  updated_at: IsoTimestampSchema.describe('Last update timestamp'),
})

export const RunSchema = z.object({
  id: UuidSchema.describe('Run unique identifier'),
  capability_id: UuidSchema.describe('Referenced capability ID'),
  caller_id: UuidSchema.describe('User or service that invoked the capability'),
  environment: z
    .enum(['dev', 'staging', 'prod'])
    .describe('Execution environment'),
  status: z
    .enum(['pending', 'approved', 'running', 'succeeded', 'failed', 'rejected'])
    .describe('Current execution status'),
  input: JsonSchema.nullable().describe('Invocation input data'),
  output: JsonSchema.nullable().describe('Execution result data'),
  latency_ms: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .describe('Execution time in milliseconds'),
  correlation_id: UuidSchema.describe('Tracing correlation ID'),
  created_at: IsoTimestampSchema.describe('Creation timestamp'),
})

export const ApprovalSchema = z.object({
  id: UuidSchema.describe('Approval unique identifier'),
  run_id: UuidSchema.describe('Associated run ID'),
  approver_id: UuidSchema.describe('User who approved or rejected'),
  status: z
    .enum(['requested', 'approved', 'rejected', 'expired'])
    .describe('Approval status'),
  expires_at: IsoTimestampSchema.describe('Approval expiration timestamp'),
  created_at: IsoTimestampSchema.describe('Request creation timestamp'),
})

export const AuditEventSchema = z.object({
  id: UuidSchema.describe('Audit event unique identifier'),
  caller_id: UuidSchema.describe('User or service that triggered the event'),
  capability_id: UuidSchema.describe('Associated capability ID'),
  environment: z
    .enum(['dev', 'staging', 'prod'])
    .describe('Event environment'),
  status: z
    .enum(['pending', 'approved', 'running', 'succeeded', 'failed', 'rejected'])
    .describe('Resulting status'),
  latency_ms: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .describe('Operation latency'),
  created_at: IsoTimestampSchema.describe('Event timestamp'),
})

// ============================================================================
// REQUEST/RESPONSE SCHEMAS - API contracts
// ============================================================================

export const InvokeCapabilityRequestSchema = z.object({
  capability_id: z
    .string()
    .uuid()
    .describe('Target capability ID'),
  environment: z
    .enum(['dev', 'staging', 'prod'])
    .describe('Target environment'),
  input: JsonSchema.describe('Input data for the capability'),
  idempotency_key: z
    .string()
    .optional()
    .describe('Optional idempotency key for retries'),
})

export const InvokeCapabilityResponseSchema = z.object({
  success: z.boolean().describe('Operation success indicator'),
  data: JsonSchema.nullable().describe('Response payload'),
  error: z.string().nullable().describe('Error message if applicable'),
  correlation_id: UuidSchema.describe('Tracing correlation ID'),
})

export const ApprovalRequestSchema = z.object({
  run_id: UuidSchema.describe('Run to approve or reject'),
  action: z
    .enum(['approve', 'reject'])
    .describe('Approval action'),
})

// ============================================================================
// INFERRED TYPES - Derived from schemas for type safety
// ============================================================================

export type Capability = z.infer<typeof CapabilitySchema>
export type Run = z.infer<typeof RunSchema>
export type Approval = z.infer<typeof ApprovalSchema>
export type AuditEvent = z.infer<typeof AuditEventSchema>

export type InvokeCapabilityRequest = z.infer<
  typeof InvokeCapabilityRequestSchema
>
export type InvokeCapabilityResponse = z.infer<
  typeof InvokeCapabilityResponseSchema
>
export type ApprovalRequest = z.infer<typeof ApprovalRequestSchema>

// ============================================================================
// VALIDATION HELPERS - Parse and validate unknown data
// ============================================================================

/**
 * Parse and validate capability data
 * @throws {z.ZodError} if validation fails
 */
export function parseCapability(data: unknown): Capability {
  return CapabilitySchema.parse(data)
}

/**
 * Safe parse capability data
 * @returns {z.SafeParseReturnType} result with success flag and data or error
 */
export function tryParseCapability(
  data: unknown
): z.SafeParseReturnType<unknown, Capability> {
  return CapabilitySchema.safeParse(data)
}

/**
 * Parse and validate run data
 * @throws {z.ZodError} if validation fails
 */
export function parseRun(data: unknown): Run {
  return RunSchema.parse(data)
}

/**
 * Safe parse run data
 * @returns {z.SafeParseReturnType} result with success flag and data or error
 */
export function tryParseRun(
  data: unknown
): z.SafeParseReturnType<unknown, Run> {
  return RunSchema.safeParse(data)
}

/**
 * Parse and validate approval data
 * @throws {z.ZodError} if validation fails
 */
export function parseApproval(data: unknown): Approval {
  return ApprovalSchema.parse(data)
}

/**
 * Safe parse approval data
 * @returns {z.SafeParseReturnType} result with success flag and data or error
 */
export function tryParseApproval(
  data: unknown
): z.SafeParseReturnType<unknown, Approval> {
  return ApprovalSchema.safeParse(data)
}

/**
 * Parse and validate audit event data
 * @throws {z.ZodError} if validation fails
 */
export function parseAuditEvent(data: unknown): AuditEvent {
  return AuditEventSchema.parse(data)
}

/**
 * Safe parse audit event data
 * @returns {z.SafeParseReturnType} result with success flag and data or error
 */
export function tryParseAuditEvent(
  data: unknown
): z.SafeParseReturnType<unknown, AuditEvent> {
  return AuditEventSchema.safeParse(data)
}

export const version = '0.1.0'
