import { useParams, useNavigate } from 'react-router-dom'
import { useRun } from '../hooks/useRuns'
import { useAuthContext } from '../providers/AuthProvider'

export function RunDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const workspaceId = user?.workspace_id || ''

  const { data: runResponse, isLoading } = useRun(workspaceId, id || '')
  const run = runResponse?.data

  if (isLoading) {
    return <div style={{ padding: '2rem' }}>Loading...</div>
  }

  if (!run) {
    return <div style={{ padding: '2rem' }}>Run not found</div>
  }

  const statusColor =
    run.status === 'succeeded'
      ? '#00cc00'
      : run.status === 'failed'
      ? '#cc0000'
      : run.status === 'running'
      ? '#0066cc'
      : '#999'

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Run Details</h1>
        <button
          onClick={() => navigate('/runs')}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#999',
            color: '#fff',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer',
          }}
        >
          Back to Runs
        </button>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>Run Metadata</h2>
        <dl style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '1rem' }}>
          <dt style={{ fontWeight: 'bold' }}>Run ID:</dt>
          <dd>{run.id}</dd>

          <dt style={{ fontWeight: 'bold' }}>Correlation ID:</dt>
          <dd>{run.correlation_id}</dd>

          <dt style={{ fontWeight: 'bold' }}>Status:</dt>
          <dd style={{ color: statusColor, fontWeight: 'bold' }}>{run.status}</dd>

          <dt style={{ fontWeight: 'bold' }}>Capability ID:</dt>
          <dd>{run.capability_id}</dd>

          <dt style={{ fontWeight: 'bold' }}>Caller ID:</dt>
          <dd>{run.caller_id}</dd>

          <dt style={{ fontWeight: 'bold' }}>Environment:</dt>
          <dd>{run.environment}</dd>

          <dt style={{ fontWeight: 'bold' }}>Latency (ms):</dt>
          <dd>{run.latency_ms || 'N/A'}</dd>

          <dt style={{ fontWeight: 'bold' }}>Created At:</dt>
          <dd>{new Date(run.created_at).toLocaleString()}</dd>
        </dl>
      </div>

      {run.input && (
        <div style={{ marginBottom: '2rem' }}>
          <h2>Input</h2>
          <pre
            style={{
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '0.375rem',
              overflow: 'auto',
            }}
          >
            {JSON.stringify(run.input, null, 2)}
          </pre>
        </div>
      )}

      {run.output && (
        <div style={{ marginBottom: '2rem' }}>
          <h2>Output</h2>
          <pre
            style={{
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '0.375rem',
              overflow: 'auto',
            }}
          >
            {JSON.stringify(run.output, null, 2)}
          </pre>
        </div>
      )}

      {run.logs && (
        <div style={{ marginBottom: '2rem' }}>
          <h2>Logs</h2>
          <pre
            style={{
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '0.375rem',
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
            }}
          >
            {run.logs}
          </pre>
        </div>
      )}
    </div>
  )
}
