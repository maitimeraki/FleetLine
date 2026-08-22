import { Skeleton } from './ui/Skeleton'

export function LoadingState() {
  return (
    <div className="space-y-4 p-8">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-64 w-full" />
      <div className="grid grid-cols-4 gap-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    </div>
  )
}
