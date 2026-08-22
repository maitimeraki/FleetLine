import { z } from 'zod';

export const RunInvocationDtoSchema = z.object({
  input: z.record(z.any()),
  workspace_id: z.string().optional(),
});

export type RunInvocationDto = z.infer<typeof RunInvocationDtoSchema>;

export interface RunResponseDto {
  success: boolean;
  data?: {
    correlationId: string;
    runId: string;
    pollUrl: string;
  };
  error?: string;
  correlation_id?: string;
}

export interface InvocationMessage {
  correlationId: string;
  capabilityId: string;
  workspaceId: string;
  runId: string;
  input: Record<string, any>;
  adapterConfig: Record<string, any>;
  adapterType: string;
  caller: string;
  createdAt: string;
}
