import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import posthog from 'posthog-js'
import { LoginPage } from './pages/LoginPage'
import { CapabilitiesPage } from './pages/CapabilitiesPage'
import { CapabilityDetailPage } from './pages/CapabilityDetailPage'
import { RunsPage } from './pages/RunsPage'
import { RunDetailPage } from './pages/RunDetailPage'
import { DashboardPage } from './pages/DashboardPage'
import { ApprovalsPage } from './pages/ApprovalsPage'
import { useAuth } from './hooks/useAuth'
import { ErrorBoundary } from './components/ErrorBoundary'
import { NotificationProvider } from './components/NotificationProvider'
import { AppShell } from './components/layout/AppShell'

const queryClient = new QueryClient()

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div style={{padding: '2rem', textAlign: 'center'}}>Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <AppShell>{children}</AppShell>
}

function RouteTracker() {
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    posthog.capture('$pageview', {
      '$current_url': window.location.href,
    })
  }, [location])

  useEffect(() => {
    if (user) {
      posthog.identify(user.id, {
        email: user.email,
        workspace_id: user.workspace_id,
      })
    }
  }, [user])

  return null
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <NotificationProvider />
        <BrowserRouter>
          <RouteTracker />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
            <Route path="/dashboard" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
            <Route path="/approvals" element={<ProtectedLayout><ApprovalsPage /></ProtectedLayout>} />
            <Route path="/capabilities" element={<ProtectedLayout><CapabilitiesPage /></ProtectedLayout>} />
            <Route path="/capabilities/:id" element={<ProtectedLayout><CapabilityDetailPage /></ProtectedLayout>} />
            <Route path="/capabilities/:id/edit" element={<ProtectedLayout><CapabilityDetailPage /></ProtectedLayout>} />
            <Route path="/runs" element={<ProtectedLayout><RunsPage /></ProtectedLayout>} />
            <Route path="/runs/:id" element={<ProtectedLayout><RunDetailPage /></ProtectedLayout>} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

