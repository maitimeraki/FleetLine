import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../api/client'
import { useAuthContext } from '../providers/AuthProvider'

export function LoginPage() {
  const navigate = useNavigate()
  const { user, loading } = useAuthContext()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [user, navigate])

  const handleOAuthLogin = async (provider: 'github' | 'google') => {
    setError(null)
    setIsLoading(true)
    try {
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (oauthError) throw oauthError

      if (data?.url) {
        window.location.href = data.url
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed'
      setError(message)
      setIsLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: '2rem',
        padding: '2rem',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1>Relay Control Plane</h1>
        <p style={{ color: '#666' }}>Manage and monitor your capabilities</p>
      </div>

      {error && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#fee',
            color: '#c00',
            borderRadius: '0.375rem',
            border: '1px solid #fcc',
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: 0 }}>
            <strong>Error:</strong> {error}
          </p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
        <button
          onClick={() => handleOAuthLogin('github')}
          disabled={isLoading}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            backgroundColor: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            minWidth: '200px',
          }}
        >
          <span>⚫</span>
          Sign in with GitHub
        </button>

        <button
          onClick={() => handleOAuthLogin('google')}
          disabled={isLoading}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            backgroundColor: '#fff',
            color: '#333',
            border: '1px solid #ddd',
            borderRadius: '0.375rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            minWidth: '200px',
          }}
        >
          <span>🔵</span>
          Sign in with Google
        </button>
      </div>

      <p style={{ color: '#999', fontSize: '0.875rem', maxWidth: '400px', textAlign: 'center' }}>
        Choose your authentication method to continue. Both GitHub and Google are supported.
      </p>
    </div>
  )
}
