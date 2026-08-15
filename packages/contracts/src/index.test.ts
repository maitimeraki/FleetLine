import { describe, it, expect } from 'vitest'
import {
  CapabilitySchema,
  RunSchema,
  ApprovalSchema,
  AuditEventSchema,
  InvokeCapabilityRequestSchema,
  InvokeCapabilityResponseSchema,
  ApprovalRequestSchema,
  parseCapability,
  parseRun,
  parseApproval,
  parseAuditEvent,
  tryParseCapability,
  tryParseRun,
  EnvironmentType,
  RiskLevel,
  RunStatus,
  ApprovalStatus,
} from './index'

// Test data generators
const validUuid = '550e8400-e29b-41d4-a716-446655440000'
const validTimestamp = new Date().toISOString()
const invalidUuid = 'not-a-uuid'
const invalidTimestamp = 'not-a-timestamp'

describe('Contracts - Zod Schemas', () => {
  describe('CapabilitySchema', () => {
    it('should parse valid capability with all fields', () => {
      const data = {
        id: validUuid,
        name: 'Get User',
        description: 'Retrieves a user by ID',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {
          url: 'https://api.example.com/users',
          auth: { type: 'bearer', token_env: 'API_KEY' },
        },
        input_schema: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
        output_schema: {
          type: 'object',
          properties: { id: { type: 'string' }, name: { type: 'string' } },
        },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      const result = CapabilitySchema.parse(data)
      expect(result.id).toBe(validUuid)
      expect(result.name).toBe('Get User')
      expect(result.risk_level).toBe('read')
    })

    it('should reject capability with invalid UUID', () => {
      const data = {
        id: invalidUuid,
        name: 'Get User',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with name exceeding 100 characters', () => {
      const data = {
        id: validUuid,
        name: 'a'.repeat(101),
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with empty name', () => {
      const data = {
        id: validUuid,
        name: '',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with invalid risk_level enum', () => {
      const data = {
        id: validUuid,
        name: 'Get User',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'invalid-risk',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with invalid environment enum', () => {
      const data = {
        id: validUuid,
        name: 'Get User',
        description: 'Test',
        owner: 'user-123',
        environment: 'invalid-env',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with invalid adapter_type enum', () => {
      const data = {
        id: validUuid,
        name: 'Get User',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'invalid-adapter',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should reject capability with invalid timestamp format', () => {
      const data = {
        id: validUuid,
        name: 'Get User',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: invalidTimestamp,
        updated_at: validTimestamp,
      }

      expect(() => CapabilitySchema.parse(data)).toThrow()
    })

    it('should accept valid risk_level values', () => {
      const riskLevels = ['read', 'write', 'dangerous']
      riskLevels.forEach((riskLevel) => {
        const data = {
          id: validUuid,
          name: 'Test',
          description: 'Test',
          owner: 'user-123',
          environment: 'prod' as const,
          risk_level: riskLevel as any,
          adapter_type: 'http' as const,
          adapter_config: {},
          input_schema: { type: 'object' },
          output_schema: { type: 'object' },
          version: '1.0.0',
          status: 'active' as const,
          created_at: validTimestamp,
          updated_at: validTimestamp,
        }
        expect(() => CapabilitySchema.parse(data)).not.toThrow()
      })
    })
  })

  describe('RunSchema', () => {
    it('should parse valid run with all fields', () => {
      const data = {
        id: validUuid,
        capability_id: validUuid,
        caller_id: validUuid,
        environment: 'prod',
        status: 'succeeded',
        input: { userId: 'user-123' },
        output: { id: 'user-123', name: 'John' },
        latency_ms: 250,
        correlation_id: validUuid,
        created_at: validTimestamp,
      }

      const result = RunSchema.parse(data)
      expect(result.status).toBe('succeeded')
      expect(result.latency_ms).toBe(250)
    })

    it('should parse run with nullable input and output', () => {
      const data = {
        id: validUuid,
        capability_id: validUuid,
        caller_id: validUuid,
        environment: 'prod',
        status: 'pending',
        input: null,
        output: null,
        latency_ms: null,
        correlation_id: validUuid,
        created_at: validTimestamp,
      }

      const result = RunSchema.parse(data)
      expect(result.input).toBeNull()
      expect(result.output).toBeNull()
      expect(result.latency_ms).toBeNull()
    })

    it('should reject run with invalid status enum', () => {
      const data = {
        id: validUuid,
        capability_id: validUuid,
        caller_id: validUuid,
        environment: 'prod',
        status: 'invalid-status',
        input: {},
        output: {},
        latency_ms: 100,
        correlation_id: validUuid,
        created_at: validTimestamp,
      }

      expect(() => RunSchema.parse(data)).toThrow()
    })

    it('should reject run with negative latency_ms', () => {
      const data = {
        id: validUuid,
        capability_id: validUuid,
        caller_id: validUuid,
        environment: 'prod',
        status: 'succeeded',
        input: {},
        output: {},
        latency_ms: -100,
        correlation_id: validUuid,
        created_at: validTimestamp,
      }

      expect(() => RunSchema.parse(data)).toThrow()
    })

    it('should accept all valid RunStatus values', () => {
      const statuses = [
        'pending',
        'approved',
        'running',
        'succeeded',
        'failed',
        'rejected',
      ]
      statuses.forEach((status) => {
        const data = {
          id: validUuid,
          capability_id: validUuid,
          caller_id: validUuid,
          environment: 'prod' as const,
          status: status as any,
          input: {},
          output: {},
          latency_ms: 100,
          correlation_id: validUuid,
          created_at: validTimestamp,
        }
        expect(() => RunSchema.parse(data)).not.toThrow()
      })
    })
  })

  describe('ApprovalSchema', () => {
    it('should parse valid approval with all fields', () => {
      const data = {
        id: validUuid,
        run_id: validUuid,
        approver_id: validUuid,
        status: 'approved',
        expires_at: validTimestamp,
        created_at: validTimestamp,
      }

      const result = ApprovalSchema.parse(data)
      expect(result.status).toBe('approved')
      expect(result.id).toBe(validUuid)
    })

    it('should reject approval with invalid status enum', () => {
      const data = {
        id: validUuid,
        run_id: validUuid,
        approver_id: validUuid,
        status: 'invalid-status',
        expires_at: validTimestamp,
        created_at: validTimestamp,
      }

      expect(() => ApprovalSchema.parse(data)).toThrow()
    })

    it('should accept all valid ApprovalStatus values', () => {
      const statuses = ['requested', 'approved', 'rejected', 'expired']
      statuses.forEach((status) => {
        const data = {
          id: validUuid,
          run_id: validUuid,
          approver_id: validUuid,
          status: status as any,
          expires_at: validTimestamp,
          created_at: validTimestamp,
        }
        expect(() => ApprovalSchema.parse(data)).not.toThrow()
      })
    })
  })

  describe('AuditEventSchema', () => {
    it('should parse valid audit event', () => {
      const data = {
        id: validUuid,
        caller_id: validUuid,
        capability_id: validUuid,
        environment: 'prod',
        status: 'succeeded',
        latency_ms: 150,
        created_at: validTimestamp,
      }

      const result = AuditEventSchema.parse(data)
      expect(result.status).toBe('succeeded')
    })

    it('should parse audit event with nullable latency_ms', () => {
      const data = {
        id: validUuid,
        caller_id: validUuid,
        capability_id: validUuid,
        environment: 'prod',
        status: 'failed',
        latency_ms: null,
        created_at: validTimestamp,
      }

      const result = AuditEventSchema.parse(data)
      expect(result.latency_ms).toBeNull()
    })

    it('should reject audit event with negative latency_ms', () => {
      const data = {
        id: validUuid,
        caller_id: validUuid,
        capability_id: validUuid,
        environment: 'prod',
        status: 'succeeded',
        latency_ms: -50,
        created_at: validTimestamp,
      }

      expect(() => AuditEventSchema.parse(data)).toThrow()
    })
  })

  describe('InvokeCapabilityRequestSchema', () => {
    it('should parse valid invoke request', () => {
      const data = {
        capability_id: validUuid,
        environment: 'prod',
        input: { userId: 'user-123' },
        idempotency_key: 'key-123',
      }

      const result = InvokeCapabilityRequestSchema.parse(data)
      expect(result.capability_id).toBe(validUuid)
      expect(result.idempotency_key).toBe('key-123')
    })

    it('should parse invoke request without idempotency_key', () => {
      const data = {
        capability_id: validUuid,
        environment: 'prod',
        input: { userId: 'user-123' },
      }

      const result = InvokeCapabilityRequestSchema.parse(data)
      expect(result.idempotency_key).toBeUndefined()
    })

    it('should reject invoke request with invalid capability_id', () => {
      const data = {
        capability_id: invalidUuid,
        environment: 'prod',
        input: { userId: 'user-123' },
      }

      expect(() => InvokeCapabilityRequestSchema.parse(data)).toThrow()
    })
  })

  describe('InvokeCapabilityResponseSchema', () => {
    it('should parse successful response', () => {
      const data = {
        success: true,
        data: { id: 'user-123', name: 'John' },
        error: null,
        correlation_id: validUuid,
      }

      const result = InvokeCapabilityResponseSchema.parse(data)
      expect(result.success).toBe(true)
      expect(result.data).toEqual({ id: 'user-123', name: 'John' })
    })

    it('should parse error response', () => {
      const data = {
        success: false,
        data: null,
        error: 'User not found',
        correlation_id: validUuid,
      }

      const result = InvokeCapabilityResponseSchema.parse(data)
      expect(result.success).toBe(false)
      expect(result.error).toBe('User not found')
    })
  })

  describe('ApprovalRequestSchema', () => {
    it('should parse approval request', () => {
      const data = {
        run_id: validUuid,
        action: 'approve',
      }

      const result = ApprovalRequestSchema.parse(data)
      expect(result.action).toBe('approve')
    })

    it('should parse rejection request', () => {
      const data = {
        run_id: validUuid,
        action: 'reject',
      }

      const result = ApprovalRequestSchema.parse(data)
      expect(result.action).toBe('reject')
    })

    it('should reject invalid action', () => {
      const data = {
        run_id: validUuid,
        action: 'invalid-action',
      }

      expect(() => ApprovalRequestSchema.parse(data)).toThrow()
    })
  })

  describe('Validation Helpers', () => {
    it('parseCapability should throw on invalid data', () => {
      expect(() => parseCapability({ invalid: 'data' })).toThrow()
    })

    it('tryParseCapability should return safe result', () => {
      const result = tryParseCapability({ invalid: 'data' })
      expect(result.success).toBe(false)
    })

    it('tryParseCapability should return success on valid data', () => {
      const validData = {
        id: validUuid,
        name: 'Test',
        description: 'Test',
        owner: 'user-123',
        environment: 'prod',
        risk_level: 'read',
        adapter_type: 'http',
        adapter_config: {},
        input_schema: { type: 'object' },
        output_schema: { type: 'object' },
        version: '1.0.0',
        status: 'active',
        created_at: validTimestamp,
        updated_at: validTimestamp,
      }

      const result = tryParseCapability(validData)
      expect(result.success).toBe(true)
    })

    it('parseRun should throw on invalid data', () => {
      expect(() => parseRun({ invalid: 'data' })).toThrow()
    })

    it('tryParseRun should return safe result', () => {
      const result = tryParseRun({ invalid: 'data' })
      expect(result.success).toBe(false)
    })

    it('parseApproval should throw on invalid data', () => {
      expect(() => parseApproval({ invalid: 'data' })).toThrow()
    })

    it('parseAuditEvent should throw on invalid data', () => {
      expect(() => parseAuditEvent({ invalid: 'data' })).toThrow()
    })
  })

  describe('Enum Values', () => {
    it('should have correct EnvironmentType values', () => {
      expect(EnvironmentType.Dev).toBe('dev')
      expect(EnvironmentType.Staging).toBe('staging')
      expect(EnvironmentType.Prod).toBe('prod')
    })

    it('should have correct RiskLevel values', () => {
      expect(RiskLevel.Read).toBe('read')
      expect(RiskLevel.Write).toBe('write')
      expect(RiskLevel.Dangerous).toBe('dangerous')
    })

    it('should have correct RunStatus values', () => {
      expect(RunStatus.Pending).toBe('pending')
      expect(RunStatus.Approved).toBe('approved')
      expect(RunStatus.Running).toBe('running')
      expect(RunStatus.Succeeded).toBe('succeeded')
      expect(RunStatus.Failed).toBe('failed')
      expect(RunStatus.Rejected).toBe('rejected')
    })

    it('should have correct ApprovalStatus values', () => {
      expect(ApprovalStatus.Requested).toBe('requested')
      expect(ApprovalStatus.Approved).toBe('approved')
      expect(ApprovalStatus.Rejected).toBe('rejected')
      expect(ApprovalStatus.Expired).toBe('expired')
    })
  })
})
