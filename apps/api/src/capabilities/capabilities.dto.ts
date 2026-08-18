import { z } from 'zod';

export const CreateCapabilityDtoSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  adapterType: z.enum(['http', 'n8n', 'custom']),
  adapterConfig: z.record(z.any()),
  inputSchema: z.record(z.any()),
  outputSchema: z.record(z.any()),
  requiresApproval: z.string().optional().default('false'),
});

export const UpdateCapabilityDtoSchema = CreateCapabilityDtoSchema.partial();

export type CreateCapabilityDto = z.infer<typeof CreateCapabilityDtoSchema>;
export type UpdateCapabilityDto = z.infer<typeof UpdateCapabilityDtoSchema>;
