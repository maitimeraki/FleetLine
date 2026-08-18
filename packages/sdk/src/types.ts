// Types for the Relay SDK
// These align with the contracts package schemas

export interface Capability {
  id: string;
  name: string;
  description: string;
  owner: string;
  environment: 'dev' | 'staging' | 'prod';
  risk_level: 'read' | 'write' | 'dangerous';
  adapter_type: 'http' | 'n8n';
  adapter_config: Record<string, unknown>;
  input_schema: Record<string, unknown>;
  output_schema: Record<string, unknown>;
  version: string;
  status: 'active' | 'draft' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface Run {
  id: string;
  capability_id: string;
  caller_id: string;
  environment: 'dev' | 'staging' | 'prod';
  status: 'pending' | 'approved' | 'running' | 'succeeded' | 'failed' | 'rejected';
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
  latency_ms: number | null;
  correlation_id: string;
  created_at: string;
}

export interface CreateCapabilityDto {
  name: string;
  description?: string;
  adapterType: 'http' | 'n8n' | 'custom';
  adapterConfig: Record<string, unknown>;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  requiresApproval?: string;
}

export interface UpdateCapabilityDto {
  name?: string;
  description?: string;
  adapterType?: 'http' | 'n8n' | 'custom';
  adapterConfig?: Record<string, unknown>;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  requiresApproval?: string;
}

export interface LoginResponse {
  token: string;
  email: string;
}

export interface RunCapabilityResponse {
  success: boolean;
  data?: {
    correlationId: string;
    runId: string;
    pollUrl: string;
  };
  error?: string;
  correlation_id: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
