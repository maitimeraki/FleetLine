# Task 2: Create packages/contracts with Zod Schemas

**Status:** DONE

## Summary

Successfully implemented the Relay Control Plane contracts package as the single source of truth for all data contracts consumed across web, api, worker, sdk, cli, and MCP.

## Deliverables

### 1. Schemas Implemented

**Enums (5 total):**
- `EnvironmentType`: 'dev' | 'staging' | 'prod'
- `RiskLevel`: 'read' | 'write' | 'dangerous'
- `RunStatus`: 'pending' | 'approved' | 'running' | 'succeeded' | 'failed' | 'rejected'
- `ApprovalStatus`: 'requested' | 'approved' | 'rejected' | 'expired'
- `AdapterType`: 'http' | 'n8n'

**Core Schemas (4 total):**
- `CapabilitySchema`: 15 fields (id, name, description, owner, environment, risk_level, adapter_type, adapter_config, input_schema, output_schema, version, status, created_at, updated_at)
- `RunSchema`: 9 fields with nullable input/output/latency_ms
- `ApprovalSchema`: 5 fields with expiration tracking
- `AuditEventSchema`: 7 fields for compliance logging

**Request/Response Envelopes:**
- `InvokeCapabilityRequestSchema`: capability invocation with optional idempotency key
- `InvokeCapabilityResponseSchema`: standardized response envelope with success/data/error/correlation_id
- `ApprovalRequestSchema`: approve/reject action envelope

### 2. Type Exports

Derived types exported via `z.infer<>`:
- `type Capability = z.infer<typeof CapabilitySchema>`
- `type Run = z.infer<typeof RunSchema>`
- `type Approval = z.infer<typeof ApprovalSchema>`
- `type AuditEvent = z.infer<typeof AuditEventSchema>`
- `type InvokeCapabilityRequest = z.infer<typeof InvokeCapabilityRequestSchema>`
- `type InvokeCapabilityResponse = z.infer<typeof InvokeCapabilityResponseSchema>`
- `type ApprovalRequest = z.infer<typeof ApprovalRequestSchema>`

### 3. Validation Helpers

Synchronous parsing functions (throw on error):
- `parseCapability(data: unknown): Capability`
- `parseRun(data: unknown): Run`
- `parseApproval(data: unknown): Approval`
- `parseAuditEvent(data: unknown): AuditEvent`

Safe parsing functions (return result object):
- `tryParseCapability(data: unknown): SafeParseReturnType<unknown, Capability>`
- `tryParseRun(data: unknown): SafeParseReturnType<unknown, Run>`
- `tryParseApproval(data: unknown): SafeParseReturnType<unknown, Approval>`
- `tryParseAuditEvent(data: unknown): SafeParseReturnType<unknown, AuditEvent>`

### 4. Unit Tests

**Test Summary:** 39/39 tests passing (100%)

**Test Coverage:**
- CapabilitySchema: 9 tests (valid parsing, invalid UUID, name length, empty name, invalid enums, invalid timestamps, valid enum values)
- RunSchema: 5 tests (valid parsing, nullable fields, invalid status, negative latency, all valid statuses)
- ApprovalSchema: 3 tests (valid parsing, invalid status, all valid statuses)
- AuditEventSchema: 3 tests (valid parsing, nullable latency, negative latency rejection)
- InvokeCapabilityRequestSchema: 3 tests (valid parsing, optional idempotency key, invalid UUID rejection)
- InvokeCapabilityResponseSchema: 2 tests (success and error responses)
- ApprovalRequestSchema: 3 tests (approve/reject actions, invalid action rejection)
- Validation Helpers: 7 tests (throw/safe parse behavior)
- Enum Values: 4 tests (correct enum value verification)

**Test Execution Output:**
```
✓ src/index.test.ts (39 tests)

Test Files: 1 passed (1)
Tests:      39 passed (39)
Duration:   11ms
```

## Files Modified

1. **packages/contracts/src/index.ts** (new: 265 lines)
   - All enums, schemas, types, validation helpers
   - Comprehensive JSDoc comments
   - Utility schemas (UUID, timestamps, JSON objects)

2. **packages/contracts/src/index.test.ts** (new: 490 lines)
   - 39 comprehensive test cases
   - Covers all validation paths and edge cases
   - Uses synthetic test data (no production data)

3. **packages/contracts/package.json** (modified)
   - Added `"test": "vitest run"` script
   - Added `"vitest": "^1.0.0"` to devDependencies

4. **packages/contracts/tsconfig.json** (modified)
   - Added `src/**/*.test.ts` to exclude list
   - Prevents test files from being compiled to dist/

## Build Output

```
dist/
  ├── index.d.ts (type definitions: 11.9 KB)
  ├── index.d.ts.map (source map)
  ├── index.js (compiled: 9.3 KB)
  ├── index.js.map (source map)
  └── [test files excluded from distribution]
```

## Commits Made

| Hash | Message |
|------|---------|
| `aecd0e7` | feat: implement Zod contracts package with core schemas - Add enums: EnvironmentType, RiskLevel, RunStatus, ApprovalStatus, AdapterType - Implement core schemas: Capability, Run, Approval, AuditEvent - Create request/response envelopes: InvokeCapabilityRequest, InvokeCapabilityResponse, ApprovalRequest - Export inferred types for full type safety - Add validation helpers: parseCapability, parseRun, parseApproval, parseAuditEvent with safe parse variants - Include 39 comprehensive unit tests covering all schemas and validations - All tests passing (39/39) - Single source of truth for data contracts across web, api, worker, sdk, cli, mcp |

**Statistics:**
- 4 files changed
- 896 insertions
- 4 deletions

## Validation Checklist

- ✅ TypeScript strict mode: passes
- ✅ Type inference: all `z.infer<>` types correctly derived
- ✅ Build: `npm run build` succeeds without errors
- ✅ Tests: `npm test` - 39/39 passing
- ✅ No console.log or debug statements
- ✅ No hardcoded secrets or credentials
- ✅ All enum values match specification
- ✅ UUID v4 validation enforced
- ✅ ISO 8601 timestamp validation with millisecond precision
- ✅ Name length constraints (1-100 characters)
- ✅ Nullable fields handled correctly
- ✅ Single source of truth established

## Key Features

1. **Single Source of Truth**: All downstream packages (web, api, worker, sdk, cli, mcp) import from this package
2. **Type-Safe**: Full TypeScript inference from Zod schemas
3. **Validation at Boundaries**: Parse functions validate all external data
4. **Safe Parsing**: `tryParse*()` functions for non-throwing validation
5. **Comprehensive Testing**: 39 test cases cover all schemas and edge cases
6. **Clean Separation**: Enums, schemas, types, and helpers clearly organized
7. **Well-Documented**: JSDoc comments on all public exports

## Design Decisions

1. **Zod for Schemas**: Runtime validation + TypeScript type inference = best-in-class type safety
2. **Enum Exports**: Both string enums for runtime AND Zod enums for schema validation
3. **Nullable Fields**: Used `.nullable()` on input, output, and latency_ms for partial data
4. **JSON Objects**: Recursive `z.record(z.unknown())` for arbitrary JSON payloads
5. **Passthrough on adapter_config**: Allows adapter-specific fields without validation
6. **Validation Helpers**: Both throwing and safe versions for different use cases

## Concerns

None. The implementation is complete, tested, and ready for consumption by downstream tasks.

## Next Steps

- Task 3: Set up Supabase project and Drizzle migrations (will import from @relay/contracts)
- Task 4: Implement Supabase Auth and NestJS guards (will use Capability, Run, Approval types)
- Task 5: Build capability Registry CRUD endpoints (will validate with these schemas)
