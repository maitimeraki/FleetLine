import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReactTable, getCoreRowModel, flexRender, ColumnDef } from '@tanstack/react-table'
import { useRuns } from '../hooks/useRuns'
import { useAuthContext } from '../providers/AuthProvider'

interface Run {
  id: string
  capability_id: string
  caller_id: string
  status: string
  latency_ms: number | null
  correlation_id: string
  created_at: string
}

export function RunsPage() {
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const workspaceId = user?.workspace_id || ''
  const [page, setPage] = useState(0)

  const { data: runsResponse, isLoading } = useRuns(workspaceId, page, 20)
  const runs = (runsResponse?.data as Run[]) || []

  const columns: ColumnDef<Run>[] = [
    {
      accessorKey: 'id',
      header: 'Run ID',
      cell: (info) => (
        <button onClick={() => navigate(`/runs/${String(info.getValue())}`)} style={{background: 'none', border: 'none', color: '#0066cc', cursor: 'pointer', textDecoration: 'underline'}}>
          {String(info.getValue()).substring(0, 8)}...
        </button>
      ),
    },
    {
      accessorKey: 'capability_id',
      header: 'Capability ID',
      cell: (info) => String(info.getValue()).substring(0, 8) + '...',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const status = String(info.getValue())
        const color = status === 'succeeded' ? '#00cc00' : status === 'failed' ? '#cc0000' : status === 'running' ? '#0066cc' : '#999'
        return <span style={{color, fontWeight: 'bold'}}>{status}</span>
      },
    },
    {
      accessorKey: 'latency_ms',
      header: 'Latency (ms)',
      cell: (info) => info.getValue() || 'N/A',
    },
    {
      accessorKey: 'correlation_id',
      header: 'Correlation ID',
      cell: (info) => String(info.getValue()).substring(0, 8) + '...',
    },
    {
      accessorKey: 'created_at',
      header: 'Created At',
      cell: (info) => new Date(String(info.getValue())).toLocaleString(),
    },
  ]

  const table = useReactTable({data: runs, columns, getCoreRowModel: getCoreRowModel()})

  return (
    <div style={{padding: '2rem'}}>
      <h1 style={{marginBottom: '2rem'}}>Run History</h1>
      {isLoading ? <p>Loading...</p> : runs.length === 0 ? <p>No runs found</p> : (
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} style={{borderBottom: '1px solid #ddd'}}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} style={{padding: '0.75rem', textAlign: 'left', fontWeight: 'bold'}}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} style={{borderBottom: '1px solid #eee'}}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} style={{padding: '0.75rem'}}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div style={{marginTop: '1rem', display: 'flex', gap: '0.5rem'}}>
        <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} style={{padding: '0.5rem 1rem', backgroundColor: page === 0 ? '#ccc' : '#0066cc', color: '#fff', border: 'none', borderRadius: '0.25rem', cursor: page === 0 ? 'default' : 'pointer'}}>Previous</button>
        <span style={{padding: '0.5rem 1rem'}}>Page {page + 1}</span>
        <button onClick={() => setPage(page + 1)} disabled={runs.length < 20} style={{padding: '0.5rem 1rem', backgroundColor: runs.length < 20 ? '#ccc' : '#0066cc', color: '#fff', border: 'none', borderRadius: '0.25rem', cursor: runs.length < 20 ? 'default' : 'pointer'}}>Next</button>
      </div>
    </div>
  )
}
