import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.length < 20) {
  console.error('FATAL: Invalid VITE_SUPABASE_ANON_KEY in .env - must be a valid Supabase key')
  throw new Error('Missing or invalid Supabase API key. Check .env file for VITE_SUPABASE_ANON_KEY')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
})

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    total: number
    page: number
    limit: number
  }
}

export class ApiClient {
  private baseUrl: string

  constructor() {
    this.baseUrl = API_BASE
  }

  setToken(_token: string): void {
    // Token is managed by Supabase via httpOnly cookies
    // No action needed - Supabase automatically sends tokens with requests
  }

  clearToken(): void {
    // Token cleanup handled by Supabase logout
    // No action needed
  }

  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (options.headers && typeof options.headers === 'object') {
      Object.assign(headers, options.headers)
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error((errorData as any).error || `HTTP ${response.status}`)
    }

    return response.json() as Promise<ApiResponse<T>>
  }

  async listCapabilities(
    workspaceId: string,
    page: number = 0,
    limit: number = 20
  ): Promise<ApiResponse<any>> {
    return this.fetch(
      `/v1/workspaces/${workspaceId}/capabilities?page=${page}&limit=${limit}`
    )
  }

  async getCapability(workspaceId: string, capabilityId: string): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/capabilities/${capabilityId}`)
  }

  async createCapability(workspaceId: string, data: any): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/capabilities`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCapability(
    workspaceId: string,
    capabilityId: string,
    data: any
  ): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/capabilities/${capabilityId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCapability(workspaceId: string, capabilityId: string): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/capabilities/${capabilityId}`, {
      method: 'DELETE',
    })
  }

  async listRuns(
    workspaceId: string,
    page: number = 0,
    limit: number = 20
  ): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/runs?page=${page}&limit=${limit}`)
  }

  async getRun(workspaceId: string, runId: string): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/workspaces/${workspaceId}/runs/${runId}`)
  }

  async invokeCapability(
    workspaceId: string,
    capabilityId: string,
    input: any
  ): Promise<ApiResponse<any>> {
    return this.fetch(`/v1/capabilities/${capabilityId}/run`, {
      method: 'POST',
      body: JSON.stringify({
        workspace_id: workspaceId,
        input,
      }),
    })
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async patch<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()
export const client = apiClient
