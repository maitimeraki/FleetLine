import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCapability } from '../hooks/useCapabilities'
import { useAuthContext } from '../providers/AuthProvider'
import { TestInvokeModal } from '../components/TestInvokeModal'

export function CapabilityDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const workspaceId = user?.workspace_id || ''

  const [showInvokeModal, setShowInvokeModal] = useState(false)

  const { data: capabilityResponse, isLoading } = useCapability(workspaceId, id || '')
  const capability = capabilityResponse?.data

  if (isLoading) {
    return <div style={{padding: '2rem'}}>Loading...</div>
  }

  if (!capability) {
    return <div style={{padding: '2rem'}}>Capability not found</div>
  }

  const statusColor = capability.status === 'active' ? '#00cc00' : capability.status === 'archived' ? '#cc0000' : '#999'

  return (
    <div style={{padding: '2rem'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
        <h1>{capability.name}</h1>
        <div style={{display: 'flex', gap: '0.5rem'}}>
          <button onClick={() => setShowInvokeModal(true)} style={{padding: '0.5rem 1rem', backgroundColor: '#0066cc', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer'}}>Test Invoke</button>
          <button onClick={() => navigate('/capabilities')} style={{padding: '0.5rem 1rem', backgroundColor: '#999', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer'}}>Back</button>
        </div>
      </div>

      <div style={{marginBottom: '2rem'}}>
        <h2>Metadata</h2>
        <dl style={{display: 'grid', gridTemplateColumns: '150px 1fr', gap: '1rem'}}>
          <dt style={{fontWeight: 'bold'}}>Description:</dt>
          <dd>{capability.description}</dd>
          <dt style={{fontWeight: 'bold'}}>Adapter Type:</dt>
          <dd>{capability.adapter_type}</dd>
          <dt style={{fontWeight: 'bold'}}>Status:</dt>
          <dd style={{color: statusColor, fontWeight: 'bold'}}>{capability.status}</dd>
          <dt style={{fontWeight: 'bold'}}>Environment:</dt>
          <dd>{capability.environment}</dd>
          <dt style={{fontWeight: 'bold'}}>Risk Level:</dt>
          <dd>{capability.risk_level}</dd>
          <dt style={{fontWeight: 'bold'}}>Created At:</dt>
          <dd>{new Date(capability.created_at).toLocaleString()}</dd>
          <dt style={{fontWeight: 'bold'}}>Updated At:</dt>
          <dd>{new Date(capability.updated_at).toLocaleString()}</dd>
        </dl>
      </div>

      {capability.input_schema && (
        <div style={{marginBottom: '2rem'}}>
          <h2>Input Schema</h2>
          <pre style={{backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '0.375rem', overflow: 'auto'}}>
            {JSON.stringify(capability.input_schema, null, 2)}
          </pre>
        </div>
      )}

      {capability.output_schema && (
        <div style={{marginBottom: '2rem'}}>
          <h2>Output Schema</h2>
          <pre style={{backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '0.375rem', overflow: 'auto'}}>
            {JSON.stringify(capability.output_schema, null, 2)}
          </pre>
        </div>
      )}

      {capability.adapter_config && (
        <div style={{marginBottom: '2rem'}}>
          <h2>Adapter Configuration</h2>
          <pre style={{backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '0.375rem', overflow: 'auto'}}>
            {JSON.stringify(capability.adapter_config, null, 2)}
          </pre>
        </div>
      )}

      {showInvokeModal && (
        <TestInvokeModal
          capability={capability}
          onClose={() => setShowInvokeModal(false)}
          workspaceId={workspaceId}
        />
      )}
    </div>
  )
}
