# SDD Ledger — Relay Control Plane

**Plan:** docs/BUILD_PROMPT.md + docs/tech-stack.md  
**Created:** 2026-08-16T01:44:00Z  
**Status:** In Progress

## Global Constraints (from plan)
- **Product:** Governed execution layer for existing workflows (n8n, HTTP webhooks)
- **MVP Scope:** Registry → Auth → Policy → Invoke → Audit (no workflow builder, orchestration, or marketplace)
- **Tech Stack:** TypeScript monorepo (pnpm+Turborepo), React/Vite frontend, NestJS backend, Supabase + RabbitMQ + Redis
- **Delivery:** Phase 1 (4 weeks): Invocation loop; Phase 2 (2 weeks): Approval + n8n; Phase 3 (2 weeks): Security + Polish
- **Success Criteria:** <15min capability registration, <10min first invocation, complete audit trail, no hardcoded secrets, weekly pilot usage ≥4 weeks, ≥1 paying customer

## Build Tasks

**Task 1:** Scaffold monorepo (pnpm, Turborepo, apps/web + apps/api + apps/worker, shared tsconfig, CI lint/typecheck)
- Verify: `pnpm build` passes
- Status: complete (commits d92df2a..d9b237f, review clean)

**Task 2:** `packages/contracts` — Zod schemas (Capability, Run, Approval, AuditEvent, input/output schemas)
- Verify: Unit tests for schema parsing pass
- Status: complete (commits aecd0e7..aecd0e7, 39/39 tests passing, review clean)

**Task 3:** Supabase project + Drizzle schema (workspaces, users, memberships, capabilities, runs, approvals, audit_events; RLS policies)
- Verify: Migrations run, seed works, unauthenticated row reads return nothing
- Status: pending

**Task 4:** Auth + guards (Supabase Auth, NestJS AuthGuard, RolesGuard, WorkspaceGuard; default deny)
- Verify: Unauthorized caller gets 401/403; default deny at DB layer
- Status: pending

**Task 5:** Registry CRUD (Admin registers capability with metadata + JSON schemas; member lists/views)
- Verify: Register n8n webhook + HTTP endpoint
- Status: pending

**Task 6:** Invocation gateway (`POST /v1/capabilities/:id/run` — auth → permission → approval check → idempotency → RabbitMQ → adapter call → response → audit)
- Verify: First invocation <10min, correlation ID in logs
- Status: pending

**Task 7:** Approval workflow (Status enum: requested → approved/rejected/expired; approve/reject endpoint; sweeper expires stale)
- Verify: Marked-write capability pauses for approval; expiry works
- Status: pending

**Task 8:** Dashboard (React SPA: capability list, run history table, run detail, test-invoke button, logs view)
- Verify: "Who called it, what was allowed, what happened" is answerable in UI
- Status: pending

**Task 9:** SDK + OpenAPI + CLI (Generate SDK, publish OpenAPI, `relay` CLI: login, list, run, runs)
- Verify: Dev runs capability via CLI in <2min
- Status: pending

**Task 10:** MCP facade (Thin server over same endpoints; tools call REST invocation paths)
- Verify: Coding agent invokes read-only capability; write one requests approval
- Status: pending

**Task 11:** Observability + hardening (OTel spans per run, Sentry, PostHog events, redaction, encryption, idempotency)
- Verify: No downstream secret in UI/logs; retry-safe actions only
- Status: pending

**Task 12:** Deploy (Vite SPA → Vercel/CF Pages; API + worker → Railway/Fly.io; Supabase + RabbitMQ + Redis managed)
- Verify: End-to-end register→invoke→approve→audit on prod
- Status: pending

## Pre-Flight Scan Results
- ✅ No task contradictions detected
- ✅ No conflicts with Global Constraints
- ✅ Build order is sequential (each task depends on prior setup)
- ✅ Ready for execution

---

## Execution Log

(Entries appended as tasks complete)
