import { useState, useEffect } from 'react'
import { supabase, apiClient } from '../api/client'

export interface AuthUser {
  id: string
  email: string
  workspace_id: string
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()

        if (sessionErr) {
          console.warn('Session error:', sessionErr)
        }

        // If we have a session, extract user from it directly (avoids 401 on getUser call)
        if (sessionData?.session) {
          const token = sessionData.session.access_token
          apiClient.setToken(token)

          const sessionUser = sessionData.session.user
          if (sessionUser) {
            setUser({
              id: sessionUser.id,
              email: sessionUser.email || '',
              workspace_id: sessionUser.user_metadata?.workspace_id || '',
            })
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Auth error'
        console.error('Auth init error:', message)
        setError(message)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    // Listen for auth state changes and sync with backend
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const token = session.access_token
        apiClient.setToken(token)
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          workspace_id: session.user.user_metadata?.workspace_id || '',
        })
        setError(null)

        // Sync with backend on login/signup
        if (event === 'SIGNED_IN') {
          try {
            await apiClient.post('/auth/callback', {
              user: {
                id: session.user.id,
                email: session.user.email,
              },
              session: {
                access_token: token,
                expires_at: Math.floor(Date.now() / 1000) + (session.expires_in || 3600),
              },
            })
          } catch (syncErr) {
            console.warn('Backend sync failed:', syncErr)
          }
        }
      } else {
        apiClient.clearToken()
        setUser(null)
      }
    })

    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  // Auto-refresh token every 30 minutes
  useEffect(() => {
    if (!user) return

    const refreshInterval = setInterval(async () => {
      try {
        const { data, error: err } = await supabase.auth.refreshSession()
        if (err) throw err

        if (data?.session) {
          const token = data.session.access_token
          apiClient.setToken(token)

          // Call backend refresh endpoint to log activity
          try {
            await apiClient.post('/auth/refresh', {})
          } catch (apiErr) {
            console.warn('Backend refresh logging failed', apiErr)
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Token refresh error')
      }
    }, 30 * 60 * 1000) // 30 minutes

    return () => clearInterval(refreshInterval)
  }, [user])

  const logout = async () => {
    try {
      // Call backend logout to revoke token
      try {
        await apiClient.post('/auth/logout', {})
      } catch (apiErr) {
        console.warn('Backend logout failed', apiErr)
      }

      // Sign out from Supabase
      await supabase.auth.signOut()
      apiClient.clearToken()
      setUser(null)
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Logout error'
      setError(message)
      apiClient.clearToken()
      setUser(null)
    }
  }

  return { user, loading, error, logout }
}
