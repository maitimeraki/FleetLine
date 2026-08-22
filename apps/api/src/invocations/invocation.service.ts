import { Injectable, NotFoundException, Inject, Optional } from '@nestjs/common';
import { getDatabase } from '../db/index.js';
import { capabilities, runs, approvals } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { RunInvocationDto, InvocationMessage } from './invocation.dto.js';
import { createSpan, setSpanAttribute } from '../observability/tracing.js';
import { captureException } from '../observability/sentry.js';

export interface RabbitMQPublisher {
  publish(queue: string, message: any): Promise<void>;
}

@Injectable()
export class InvocationService {
  constructor(
    @Optional() @Inject('REDIS_CLIENT') private redisClient?: any,
    @Optional() @Inject('RABBITMQ_PUBLISHER') private rabbitMQPublisher?: RabbitMQPublisher,
  ) {}

  private generateIdempotencyKey(workspaceId: string, capabilityId: string, callerId: string, input: Record<string, any>): string {
    const hash = createHash('sha256').update(JSON.stringify(input)).digest('hex');
    return `invocation:${workspaceId}:${capabilityId}:${callerId}:${hash}`;
  }

  async runCapability(
    capabilityId: string,
    workspaceId: string,
    callerId: string,
    dto: RunInvocationDto,
  ) {
    return createSpan('invocation.runCapability', async () => {
      setSpanAttribute('workspaceId', workspaceId);
      setSpanAttribute('capabilityId', capabilityId);

      try {
        const db = getDatabase();

        // 1. Lookup capability
        const capability = await createSpan('capability.lookup', async () => {
          const rows = await db
            .select()
            .from(capabilities)
            .where(and(eq(capabilities.id, capabilityId as any), eq(capabilities.workspaceId, workspaceId as any)))
            .limit(1);
          return rows;
        });

        if (!capability || capability.length === 0) {
          throw new NotFoundException('Capability not found');
        }

        const cap = capability[0];

        // 2. If capability requires approval, create approval record and return 202
        if (cap.requiresApproval === 'true') {
          return createSpan('approval.workflow', async () => {
            const runId = uuidv4();
            const correlationId = uuidv4();

            await db.insert(runs).values({
              id: runId as any,
              workspaceId: workspaceId as any,
              capabilityId: capabilityId as any,
              status: 'pending' as any,
              input: dto.input as any,
              correlationId,
              createdBy: callerId as any,
            });

            const expiresAt = new Date(Date.now() + 86400000);
            await db.insert(approvals).values({
              workspaceId: workspaceId as any,
              runId: runId as any,
              status: 'requested' as any,
              requestedBy: callerId as any,
              expiresAt: expiresAt as any,
            });

            setSpanAttribute('correlationId', correlationId);
            setSpanAttribute('runId', runId);

            return {
              correlationId,
              runId,
              pollUrl: `/v1/workspaces/${workspaceId}/runs/${runId}`,
              status: 'approval_pending',
            };
          });
        }

        // 3. Check idempotency
        const idempotencyKey = this.generateIdempotencyKey(workspaceId, capabilityId, callerId, dto.input);

        if (this.redisClient) {
          const cachedRunId = await this.redisClient.get(idempotencyKey);

          if (cachedRunId) {
            setSpanAttribute('idempotency', 'cache_hit');
            const existingRuns = await db
              .select()
              .from(runs)
              .where(eq(runs.id, cachedRunId as any))
              .limit(1);

            if (existingRuns && existingRuns.length > 0) {
              return {
                correlationId: existingRuns[0].correlationId,
                runId: cachedRunId,
                pollUrl: `/v1/workspaces/${workspaceId}/runs/${cachedRunId}`,
              };
            }
          }
        }

        // 4. Create run record
        const runId = uuidv4();
        const correlationId = uuidv4();

        await createSpan('run.create', async () => {
          await db.insert(runs).values({
            id: runId as any,
            workspaceId: workspaceId as any,
            capabilityId: capabilityId as any,
            status: 'pending' as any,
            input: dto.input as any,
            correlationId,
            createdBy: callerId as any,
          });
        });

        // 5. Cache idempotency key (24h TTL)
        if (this.redisClient) {
          await this.redisClient.setex(idempotencyKey, 86400, runId);
        }

        // 6. Publish to RabbitMQ
        if (this.rabbitMQPublisher) {
          await createSpan('message.publish', async () => {
            const message: InvocationMessage = {
              correlationId,
              capabilityId,
              workspaceId,
              runId,
              input: dto.input,
              adapterConfig: cap.adapterConfig as any,
              adapterType: cap.adapterType,
              caller: callerId,
              createdAt: new Date().toISOString(),
            };

            await this.rabbitMQPublisher!.publish('invocations', message);
            setSpanAttribute('published', true);
          });
        }

        setSpanAttribute('correlationId', correlationId);
        setSpanAttribute('runId', runId);

        // 7. Return response
        return {
          correlationId,
          runId,
          pollUrl: `/v1/workspaces/${workspaceId}/runs/${runId}`,
        };
      } catch (error) {
        captureException(error, { workspaceId, capabilityId, callerId });
        throw error;
      }
    });
  }
}
