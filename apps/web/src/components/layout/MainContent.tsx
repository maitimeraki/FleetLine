import * as React from 'react'
import { useUIStore } from '../../stores/uiStore'
import { cn } from '../../lib/cn'

interface MainContentProps {
  children: React.ReactNode
}

export function MainContent({ children }: MainContentProps) {
  const sidebarCollapsed = useUIStore((state: any) => state.sidebarCollapsed)

  return (
    <main className={cn(
      'flex-1 overflow-y-auto pt-16 transition-all duration-200',
      sidebarCollapsed ? 'md:pl-20' : 'md:pl-60'
    )}>
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        {children}
      </div>
    </main>
  )
}
