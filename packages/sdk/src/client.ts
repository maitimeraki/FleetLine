import {
  Capability,
  Run,
  CreateCapabilityDto,
  UpdateCapabilityDto,
  LoginResponse,
  RunCapabilityResponse,
  ApiResponse,
} from './types.js';

export class RelayClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl: string, token?: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.token = token;
  }

  /**
   * Set the authentication token
   */
  setToken(token: string): void {
    this.token = token;
  }

  /**
   * Get the current authentication token
   */
  getToken(): string | undefined {
    return this.token;
  }

  /**
   * Make authenticated HTTP requests
   */
  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const options: RequestInit = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `HTTP ${response.status}: ${
          errorData.error || response.statusText
        }`
      );
    }

    return response.json() as Promise<T>;
  }

  /**
   * Login with email and password (Supabase Auth)
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<{ data: { session: { access_token: string } } }>(
      'POST',
      '/auth/login',
      { email, password }
    );

    const token = response.data.session.access_token;
    this.token = token;

    return {
      token,
      email,
    };
  }

  /**
   * List all capabilities in a workspace
   */
  async listCapabilities(
    workspaceId: string,
    page: number = 0,
    limit: number = 20
  ): Promise<Capability[]> {
    const response = await this.request<ApiResponse<Capability[]>>(
      'GET',
      `/v1/workspaces/${workspaceId}/capabilities?page=${page}&limit=${limit}`
    );

    return response.data || [];
  }

  /**
   * Get a specific capability
   */
  async getCapability(workspaceId: string, id: string): Promise<Capability> {
    const response = await this.request<ApiResponse<Capability>>(
      'GET',
      `/v1/workspaces/${workspaceId}/capabilities/${id}`
    );

    if (!response.data) {
      throw new Error('Capability not found');
    }

    return response.data;
  }

  /**
   * Create a new capability
   */
  async createCapability(
    workspaceId: string,
    dto: CreateCapabilityDto
  ): Promise<Capability> {
    const response = await this.request<ApiResponse<Capability>>(
      'POST',
      `/v1/workspaces/${workspaceId}/capabilities`,
      dto
    );

    if (!response.data) {
      throw new Error('Failed to create capability');
    }

    return response.data;
  }

  /**
   * Update a capability
   */
  async updateCapability(
    workspaceId: string,
    id: string,
    dto: UpdateCapabilityDto
  ): Promise<Capability> {
    const response = await this.request<ApiResponse<Capability>>(
      'PUT',
      `/v1/workspaces/${workspaceId}/capabilities/${id}`,
      dto
    );

    if (!response.data) {
      throw new Error('Failed to update capability');
    }

    return response.data;
  }

  /**
   * Delete a capability
   */
  async deleteCapability(workspaceId: string, id: string): Promise<void> {
    await this.request<ApiResponse<null>>(
      'DELETE',
      `/v1/workspaces/${workspaceId}/capabilities/${id}`
    );
  }

  /**
   * Run a capability
   */
  async runCapability(
    capabilityId: string,
    workspaceId: string,
    input: Record<string, unknown>
  ): Promise<RunCapabilityResponse> {
    const response = await this.request<RunCapabilityResponse>(
      'POST',
      `/v1/capabilities/${capabilityId}/run`,
      {
        workspace_id: workspaceId,
        input,
      }
    );

    return response;
  }

  /**
   * List all runs in a workspace
   */
  async listRuns(
    workspaceId: string,
    page: number = 0,
    limit: number = 20
  ): Promise<Run[]> {
    const response = await this.request<ApiResponse<Run[]>>(
      'GET',
      `/v1/workspaces/${workspaceId}/runs?page=${page}&limit=${limit}`
    );

    return response.data || [];
  }

  /**
   * Get a specific run
   */
  async getRun(workspaceId: string, id: string): Promise<Run> {
    const response = await this.request<ApiResponse<Run>>(
      'GET',
      `/v1/workspaces/${workspaceId}/runs/${id}`
    );

    if (!response.data) {
      throw new Error('Run not found');
    }

    return response.data;
  }
}

export default RelayClient;
