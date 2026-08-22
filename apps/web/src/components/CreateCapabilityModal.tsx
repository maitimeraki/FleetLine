import { useState } from 'react'

interface CreateCapabilityModalProps {
  onClose: () => void
  onSubmit: (data: any) => Promise<void>
  isLoading: boolean
}

export function CreateCapabilityModal({ onClose, onSubmit, isLoading }: CreateCapabilityModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    adapterType: 'http',
    adapterConfig: '{}',
    inputSchema: '{}',
    outputSchema: '{}',
    requiresApproval: false,
  })
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    try {
      setError(null)
      if (!formData.name.trim()) {
        setError('Name is required')
        return
      }
      const payload = {
        name: formData.name,
        description: formData.description,
        adapterType: formData.adapterType,
        adapterConfig: JSON.parse(formData.adapterConfig),
        inputSchema: JSON.parse(formData.inputSchema),
        outputSchema: JSON.parse(formData.outputSchema),
        requiresApproval: formData.requiresApproval.toString(),
      }
      await onSubmit(payload)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid input')
    }
  }

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}} onClick={onClose}>
      <div style={{backgroundColor: '#fff', padding: '2rem', borderRadius: '0.5rem', minWidth: '500px', maxWidth: '90%', maxHeight: '80vh', overflow: 'auto'}} onClick={(e) => e.stopPropagation()}>
        <h2 style={{marginBottom: '1rem'}}>Create Capability</h2>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Name:</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}/>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Description:</label>
          <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} style={{width: '100%', minHeight: '100px', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}/>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Adapter Type:</label>
          <select value={formData.adapterType} onChange={(e) => setFormData({...formData, adapterType: e.target.value})} style={{width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}>
            <option value="http">HTTP</option>
            <option value="n8n">n8n</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Adapter Config (JSON):</label>
          <textarea value={formData.adapterConfig} onChange={(e) => setFormData({...formData, adapterConfig: e.target.value})} style={{width: '100%', minHeight: '100px', fontFamily: 'monospace', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}/>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Input Schema (JSON):</label>
          <textarea value={formData.inputSchema} onChange={(e) => setFormData({...formData, inputSchema: e.target.value})} style={{width: '100%', minHeight: '100px', fontFamily: 'monospace', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}/>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'block', marginBottom: '0.25rem', fontWeight: 'bold'}}>Output Schema (JSON):</label>
          <textarea value={formData.outputSchema} onChange={(e) => setFormData({...formData, outputSchema: e.target.value})} style={{width: '100%', minHeight: '100px', fontFamily: 'monospace', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '0.25rem'}}/>
        </div>
        <div style={{marginBottom: '1rem'}}>
          <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <input type="checkbox" checked={formData.requiresApproval} onChange={(e) => setFormData({...formData, requiresApproval: e.target.checked})}/>
            Requires Approval
          </label>
        </div>
        {error && <div style={{color: '#cc0000', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#ffe6e6', borderRadius: '0.25rem'}}>{error}</div>}
        <div style={{display: 'flex', gap: '0.5rem'}}>
          <button onClick={handleSubmit} disabled={isLoading} style={{padding: '0.5rem 1rem', backgroundColor: isLoading ? '#ccc' : '#0066cc', color: '#fff', border: 'none', borderRadius: '0.25rem', cursor: isLoading ? 'default' : 'pointer'}}>{isLoading ? 'Creating...' : 'Create'}</button>
          <button onClick={onClose} disabled={isLoading} style={{padding: '0.5rem 1rem', backgroundColor: '#999', color: '#fff', border: 'none', borderRadius: '0.25rem', cursor: 'pointer'}}>Cancel</button>
        </div>
      </div>
    </div>
  )
}
