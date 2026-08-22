import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/AlertDialog'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import { client } from '../api/client'

interface Approval {
  id: string
  capability_id: string
  status: 'pending' | 'approved' | 'rejected' | 'expired'
  requester_email: string
  input_payload: any
  created_at: string
  expires_at: string
  decision_reason?: string
}

function ApprovalCard({ approval, onApprove, onReject, isLoading }: {
  approval: Approval
  onApprove: () => void
  onReject: () => void
  isLoading: boolean
}) {
  const expiresAt = new Date(approval.expires_at)
  const now = new Date()
  const minutesLeft = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 60000))

  return (
    <Card className="p-6 mb-4">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">{approval.capability_id}</h3>
          <p className="text-sm text-gray-500">Requested by {approval.requester_email}</p>
        </div>
        <Badge variant={approval.status === 'pending' ? 'secondary' : 'default'}>
          {approval.status}
        </Badge>
      </div>

      <div className="bg-gray-50 p-4 rounded mb-4">
        <p className="text-xs font-semibold text-gray-600 mb-2">Input</p>
        <pre className="text-xs overflow-auto max-h-48 text-gray-700">
          {JSON.stringify(approval.input_payload, null, 2)}
        </pre>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>Expires in {minutesLeft} minutes</span>
        </div>
      </div>

      {approval.status === 'pending' && (
        <div className="flex gap-3">
          <Button
            onClick={onApprove}
            disabled={isLoading}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve
          </Button>
          <Button
            onClick={onReject}
            disabled={isLoading}
            variant="destructive"
            className="flex-1"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Reject
          </Button>
        </div>
      )}
    </Card>
  )
}

export function ApprovalsPage() {
  const [activeTab, setActiveTab] = useState('pending')
  const [showReasonDialog, setShowReasonDialog] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve')
  const [reason, setReason] = useState('')

  const queryClient = useQueryClient()

  const { data: approvals = [], isLoading } = useQuery({
    queryKey: ['approvals', activeTab],
    queryFn: () => client.get<Approval[]>(`/approvals?status=${activeTab}`).then(res => res.data || []),
  })

  const decideMutation = useMutation({
    mutationFn: async (payload: { approval_id: string; status: string; decision_reason?: string }) => {
      return client.patch(`/approvals/${payload.approval_id}`, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] })
      setShowReasonDialog(false)
      setSelectedApproval(null)
      setReason('')
    },
  })

  const handleDecision = (approval: Approval, type: 'approve' | 'reject') => {
    setSelectedApproval(approval)
    setActionType(type)
    setShowReasonDialog(true)
  }

  const confirmDecision = () => {
    if (!selectedApproval) return

    decideMutation.mutate({
      approval_id: selectedApproval.id,
      status: actionType === 'approve' ? 'approved' : 'rejected',
      decision_reason: reason,
    })
  }

  const tabOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'expired', label: 'Expired' },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">Approvals Center</h1>
        <p className="text-gray-500 mt-2">Review and manage capability execution requests</p>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <div className="flex gap-8">
          {tabOptions.map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`pb-3 px-1 font-medium transition-colors ${
                activeTab === tab.value
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Approvals List */}
      <div>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : approvals.length > 0 ? (
          <div>
            {approvals.map((approval: Approval) => (
              <ApprovalCard
                key={approval.id}
                approval={approval}
                onApprove={() => handleDecision(approval, 'approve')}
                onReject={() => handleDecision(approval, 'reject')}
                isLoading={decideMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No approvals</h3>
            <p className="text-gray-600">
              {activeTab === 'pending'
                ? 'All pending approvals have been processed'
                : `No ${activeTab} approvals to show`}
            </p>
          </Card>
        )}
      </div>

      {/* Decision Dialog */}
      <AlertDialog open={showReasonDialog} onOpenChange={setShowReasonDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionType === 'approve' ? 'Approve Request' : 'Reject Request'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedApproval && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Capability</p>
                    <p className="text-sm text-gray-600">{selectedApproval.capability_id}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Requested by</p>
                    <p className="text-sm text-gray-600">{selectedApproval.requester_email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-900">
                      {actionType === 'approve' ? 'Approval' : 'Rejection'} Reason (optional)
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Enter your reason..."
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDecision}
              disabled={decideMutation.isPending}
              className={actionType === 'approve' ? 'bg-green-600' : 'bg-red-600'}
            >
              {decideMutation.isPending ? 'Processing...' : actionType === 'approve' ? 'Approve' : 'Reject'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
