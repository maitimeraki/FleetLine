import { LayoutDashboard, Boxes, CheckCircle, Activity, BarChart3, ScrollText, Settings, Users } from 'lucide-react'

export interface NavItem {
  label: string
  icon: any
  path: string
  badge?: 'dynamic' | null
  highlight?: boolean
  roles?: string[]
}

export interface NavSection {
  section: string
  items: NavItem[]
}

export function getNavigationConfig(userRole?: string): NavSection[] {
  return [
    {
      section: 'Overview',
      items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/' }],
    },
    {
      section: 'Operations',
      items: [
        { label: 'Capabilities', icon: Boxes, path: '/capabilities' },
        { label: 'Approvals', icon: CheckCircle, path: '/approvals', badge: 'dynamic', highlight: true },
        { label: 'Runs', icon: Activity, path: '/runs' },
      ],
    },
    {
      section: 'Monitoring',
      items: [
        { label: 'Analytics', icon: BarChart3, path: '/analytics' },
        { label: 'Audit Log', icon: ScrollText, path: '/audit' },
      ],
    },
    ...(userRole === 'admin'
      ? [
          {
            section: 'Administration',
            items: [
              { label: 'Settings', icon: Settings, path: '/settings', roles: ['admin'] },
              { label: 'Users', icon: Users, path: '/users', roles: ['admin'] },
            ],
          },
        ]
      : []),
  ]
}
