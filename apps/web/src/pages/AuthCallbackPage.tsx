import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../api/client'

export function AuthCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Exchange auth code for session - this processes the OAuth callback
        const { data, error: authError } = await supabase.auth.exchangeCodeForSession(
          window.location.href
        )

        if (authError) {
          throw authError
        }

        if (data?.session) {
          // Session established - navigate to dashboard
          navigate('/dashboard', { replace: true })
        } else {
          throw new Error('No session established')
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Authentication failed'
        console.error('Auth callback error:', message)
        setError(message)
        // Redirect to login after 2 seconds
        setTimeout(() => navigate('/login', { replace: true }), 2000)
      }
    }

    handleAuthCallback()
  }, [navigate])

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      {error ? (
        <>
          <p style={{ color: '#c00' }}>Error: {error}</p>
          <p style={{ color: '#999', fontSize: '0.875rem' }}>Redirecting to login...</p>
        </>
      ) : (
        <p>Processing authentication...</p>
      )}
    </div>
  )
}
