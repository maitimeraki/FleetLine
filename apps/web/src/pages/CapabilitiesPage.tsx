import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {useReactTable, getCoreRowModel, flexRender, ColumnDef} from '@tanstack/react-table'
import { useCapabilities, useDeleteCapability, useCreateCapability } from '../hooks/useCapabilities'
import { useAuthContext } from '../providers/AuthProvider'
import { CreateCapabilityModal } from '../components/CreateCapabilityModal'
import { TestInvokeModal } from '../components/TestInvokeModal'

interface Capability {
  id: string
  name: string
  description: string
  adapter_type: string
  status: 'active' | 'archived' | 'draft'
}

export function CapabilitiesPage() {
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const workspaceId = user?.workspace_id || ''

  const [page, setPage] = useState(0)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [invokeCapability, setInvokeCapability] = useState<Capability | null>(null)

  const { data: capabilitiesResponse, isLoading } = useCapabilities(workspaceId, page, 20)
  const deleteCapability = useDeleteCapability(workspaceId)
  const createCapability = useCreateCapability(workspaceId)

  const capabilities = (capabilitiesResponse?.data as Capability[]) || []

  const columns: ColumnDef<Capability>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: (info) => (
        <button onClick={() => navigate(`/capabilities/${info.row.original.id}`)} className="text-blue-600 hover:underline bg-none border-none cursor-pointer">
          {String(info.getValue())}
        </button>
      ),
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: (info) => String(info.getValue()),
    },
    {
      accessorKey: 'adapter_type',
      header: 'Adapter',
      cell: (info) => String(info.getValue()),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => String(info.getValue()),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex gap-2">
          <button onClick={() => setInvokeCapability(info.row.original)} className="px-2 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer border-none">Test</button>
          {user && (
            <>
              <button onClick={() => navigate(`/capabilities/${info.row.original.id}/edit`)} className="px-2 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 cursor-pointer border-none">Edit</button>
              <button onClick={() => deleteCapability.mutate(info.row.original.id)} className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer border-none">Delete</button>
            </>
          )}
        </div>
      ),
    },
  ]

  const table = useReactTable({data: capabilities, columns, getCoreRowModel: getCoreRowModel()})

  const handleCreate = async (data: any) => {
    await createCapability.mutateAsync(data)
    setShowCreateModal(false)
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Capabilities</h1>
        <button onClick={() => setShowCreateModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer border-none">Create Capability</button>
      </div>

      {isLoading ? <p className="text-gray-500">Loading...</p> : (
        <table className="w-full border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-gray-300">
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-3 py-3 text-left font-bold">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-gray-200 hover:bg-gray-50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex gap-2 items-center mt-4">
        <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer border-none">Previous</button>
        <span className="px-4 py-2">Page {page + 1}</span>
        <button onClick={() => setPage(page + 1)} disabled={capabilities.length < 20} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer border-none">Next</button>
      </div>

      {showCreateModal && <CreateCapabilityModal onClose={() => setShowCreateModal(false)} onSubmit={handleCreate} isLoading={createCapability.isPending}/>}
      {invokeCapability && <TestInvokeModal capability={invokeCapability} onClose={() => setInvokeCapability(null)} workspaceId={workspaceId}/>}
    </div>
  )
}
