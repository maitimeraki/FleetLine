import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api/client'

export function useCapabilities(workspaceId: string, page: number = 0, limit: number = 20) {
  return useQuery({
    queryKey: ['capabilities', workspaceId, page, limit],
    queryFn: () => apiClient.listCapabilities(workspaceId, page, limit),
    enabled: !!workspaceId,
  })
}

export function useCapability(workspaceId: string, capabilityId: string) {
  return useQuery({
    queryKey: ['capability', workspaceId, capabilityId],
    queryFn: () => apiClient.getCapability(workspaceId, capabilityId),
    enabled: !!workspaceId && !!capabilityId,
  })
}

export function useCreateCapability(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: any) => apiClient.createCapability(workspaceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['capabilities', workspaceId] })
    },
  })
}

export function useUpdateCapability(workspaceId: string, capabilityId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: any) => apiClient.updateCapability(workspaceId, capabilityId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['capability', workspaceId, capabilityId] })
      queryClient.invalidateQueries({ queryKey: ['capabilities', workspaceId] })
    },
  })
}

export function useDeleteCapability(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (capabilityId: string) =>
      apiClient.deleteCapability(workspaceId, capabilityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['capabilities', workspaceId] })
    },
  })
}

export function useInvokeCapability(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ capabilityId, input }: { capabilityId: string; input: any }) =>
      apiClient.invokeCapability(workspaceId, capabilityId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['runs', workspaceId] })
    },
  })
}
