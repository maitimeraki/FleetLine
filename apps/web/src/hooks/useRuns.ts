import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'

export function useRuns(workspaceId: string, page: number = 0, limit: number = 20) {
  return useQuery({
    queryKey: ['runs', workspaceId, page, limit],
    queryFn: () => apiClient.listRuns(workspaceId, page, limit),
    enabled: !!workspaceId,
  })
}

export function useRun(workspaceId: string, runId: string) {
  return useQuery({
    queryKey: ['run', workspaceId, runId],
    queryFn: () => apiClient.getRun(workspaceId, runId),
    enabled: !!workspaceId && !!runId,
  })
}
