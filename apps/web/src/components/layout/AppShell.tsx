import * as React from 'react'
import { TopBar } from './TopBar'
import { Sidebar } from './Sidebar'
import { MainContent } from './MainContent'
import { useUIStore } from '../../stores/uiStore'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const sidebarCollapsed = useUIStore((state: any) => state.sidebarCollapsed)
  const toggleSidebar = useUIStore((state: any) => state.toggleSidebar)

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <div className="flex flex-1 flex-col">
        <TopBar onSidebarToggle={toggleSidebar} />
        <MainContent>{children}</MainContent>
      </div>
    </div>
  )
}
