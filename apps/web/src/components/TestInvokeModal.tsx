import { useState } from 'react'
import { useInvokeCapability } from '../hooks/useCapabilities'
import { useNavigate } from 'react-router-dom'

interface TestInvokeModalProps {
  capability: any
  onClose: () => void
  workspaceId: string
}

export function TestInvokeModal({ capability, onClose, workspaceId }: TestInvokeModalProps) {
  const navigate = useNavigate()
  const [input, setInput] = useState('{}')
  const [error, setError] = useState<string | null>(null)

  const invokeCapability = useInvokeCapability(workspaceId)

  const handleInvoke = async () => {
    try {
      setError(null)
      const inputData = JSON.parse(input)
      const result = await invokeCapability.mutateAsync({
        capabilityId: capability.id,
        input: inputData,
      })

      if (result.data?.correlation_id) {
        // Navigate to the run detail page
        navigate(`/runs/${result.data.correlation_id}`)
        onClose()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invocation failed')
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#fff',
          padding: '2rem',
          borderRadius: '0.5rem',
          minWidth: '500px',
          maxWidth: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginBottom: '1rem' }}>Test Invoke: {capability.name}</h2>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Input (JSON):
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{
              width: '100%',
              minHeight: '200px',
              fontFamily: 'monospace',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '0.25rem',
            }}
          />
        </div>

        {error && (
          <div style={{ color: '#cc0000', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#ffe6e6', borderRadius: '0.25rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleInvoke}
            disabled={invokeCapability.isPending}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: invokeCapability.isPending ? '#ccc' : '#0066cc',
              color: '#fff',
              border: 'none',
              borderRadius: '0.25rem',
              cursor: invokeCapability.isPending ? 'default' : 'pointer',
            }}
          >
            {invokeCapability.isPending ? 'Invoking...' : 'Invoke'}
          </button>
          <button
            onClick={onClose}
            disabled={invokeCapability.isPending}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#999',
              color: '#fff',
              border: 'none',
              borderRadius: '0.25rem',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
