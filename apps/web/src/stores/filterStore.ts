import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FilterStore {
  capabilities: Record<string, unknown>
  approvals: Record<string, unknown>
  runs: Record<string, unknown>
  setFilter: (page: string, filters: Record<string, unknown>) => void
  resetFilters: (page: string) => void
}

export const useFilterStore = create<FilterStore>()(
  persist(
    (set) => ({
      capabilities: {},
      approvals: {},
      runs: {},
      setFilter: (page, filters) =>
        set((state) => ({
          ...state,
          [page]: filters,
        })),
      resetFilters: (page) =>
        set((state) => ({
          ...state,
          [page]: {},
        })),
    }),
    { name: 'filter-store', storage: typeof window !== 'undefined' ? sessionStorage : undefined }
  )
)
