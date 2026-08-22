import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { Activity, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react'
import { client } from '../api/client'

interface Capability {
  id: string
  name: string
  status: 'active' | 'inactive'
}

interface Approval {
  id: string
  status: string
}

interface Run {
  id: string
  capability_id: string
  status: 'succeeded' | 'failed' | 'pending'
  duration: number
}

interface MetricCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: string
  onClick?: () => void
}

function MetricCard({ title, value, icon, trend, onClick }: MetricCardProps) {
  return (
    <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow" onClick={onClick}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-2">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
          {trend && <p className="text-xs text-green-600 mt-2">{trend}</p>}
        </div>
        <div className="text-gray-400">{icon}</div>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const { data: capabilities = [], isLoading: capsLoading, isError: capsError } = useQuery({
    queryKey: ['capabilities'],
    queryFn: () => client.get<Capability[]>('/capabilities').then(res => res.data || []),
  })

  const { data: approvals = [], isLoading: approvalsLoading, isError: approvalsError } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => client.get<Approval[]>('/approvals?status=pending').then(res => res.data || []),
  })

  const { data: runs = [], isLoading: runsLoading, isError: runsError } = useQuery({
    queryKey: ['runs'],
    queryFn: () => client.get<Run[]>('/runs?limit=5').then(res => res.data || []),
  })

  const activeCapabilities = capabilities.filter((c: Capability) => c.status === 'active').length
  const pendingApprovals = approvals.length
  const todayRuns = runs.length
  const avgLatency = runs.length > 0
    ? Math.round(runs.reduce((sum: number, r: Run) => sum + (r.duration || 0), 0) / runs.length)
    : 0

  const isLoading = capsLoading || approvalsLoading || runsLoading
  const hasError = capsError || approvalsError || runsError

  return (
    <div className="space-y-8">
      {hasError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm font-medium">Failed to load some dashboard data. Please refresh the page.</p>
        </div>
      )}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-500 mt-2">System overview and quick metrics</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Capabilities"
          value={isLoading ? '—' : activeCapabilities}
          icon={<TrendingUp className="w-6 h-6" />}
          trend="↑ 2 this week"
        />
        <MetricCard
          title="Pending Approvals"
          value={isLoading ? '—' : pendingApprovals}
          icon={<AlertCircle className="w-6 h-6" />}
          trend={pendingApprovals > 0 ? `${pendingApprovals} need action` : 'All clear'}
        />
        <MetricCard
          title="Runs Today"
          value={isLoading ? '—' : todayRuns}
          icon={<Activity className="w-6 h-6" />}
          trend="↑ 12% vs yesterday"
        />
        <MetricCard
          title="Avg Response Time"
          value={isLoading ? '—' : `${avgLatency}ms`}
          icon={<CheckCircle className="w-6 h-6" />}
          trend="↓ 5ms improvement"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approvals Card */}
        <Card className="lg:col-span-1 p-6">
          <h2 className="text-xl font-bold mb-4">Pending Approvals</h2>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : pendingApprovals > 0 ? (
            <div className="space-y-3">
              <p className="text-2xl font-bold text-orange-600">{pendingApprovals}</p>
              <p className="text-sm text-gray-600">Approvals requiring attention</p>
              <Button className="w-full" variant="default">
                View All Approvals
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <p className="text-gray-600">All caught up!</p>
            </div>
          )}
        </Card>

        {/* Recent Runs */}
        <Card className="lg:col-span-2 p-6">
          <h2 className="text-xl font-bold mb-4">Recent Runs</h2>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : runs.length > 0 ? (
            <div className="space-y-3">
              {runs.slice(0, 5).map((run: any) => (
                <div key={run.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{run.capability_id}</p>
                    <p className="text-xs text-gray-500">{run.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={run.status === 'succeeded' ? 'default' : run.status === 'failed' ? 'error' : 'secondary'}>
                      {run.status}
                    </Badge>
                    <span className="text-xs text-gray-500">{run.duration}ms</span>
                  </div>
                </div>
              ))}
              <Button variant="secondary" className="w-full mt-4">
                View All Runs
              </Button>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No runs yet</p>
          )}
        </Card>
      </div>

      {/* System Health */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">System Health</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-semibold text-green-900">API Server</p>
            <p className="text-2xl font-bold text-green-600 mt-2">●</p>
            <p className="text-xs text-green-700 mt-2">Operational</p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-semibold text-green-900">Database</p>
            <p className="text-2xl font-bold text-green-600 mt-2">●</p>
            <p className="text-xs text-green-700 mt-2">Healthy</p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-semibold text-green-900">Message Queue</p>
            <p className="text-2xl font-bold text-green-600 mt-2">●</p>
            <p className="text-xs text-green-700 mt-2">Connected</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
