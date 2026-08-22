import * as React from 'react'
import { Menu, LogOut } from 'lucide-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../ui/DropdownMenu'
import { Input } from '../ui/Input'
import { useAuth } from '../../hooks/useAuth'

interface TopBarProps {
  onSidebarToggle: () => void
}

export function TopBar({ onSidebarToggle }: TopBarProps) {
  const { user, logout } = useAuth()

  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4 z-40">
      <button
        onClick={onSidebarToggle}
        className="lg:hidden p-2 hover:bg-gray-100 rounded transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 max-w-md hidden sm:block">
        <Input type="text" placeholder="Search..." />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded transition-colors">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{user?.email?.split('@')[0] || 'User'}</div>
                <div className="text-xs text-gray-500">{(user as any)?.role || 'Member'}</div>
              </div>
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48">
            <DropdownMenuItem onClick={logout} className="text-red-600 hover:bg-red-50">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
