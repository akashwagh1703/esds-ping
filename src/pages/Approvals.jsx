import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { approvalsAPI } from '../services/api'
import { formatDateTime } from '../utils/helpers'
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'

const Approvals = () => {
  const { hasPermission, user } = useAuth()
  const [approvals, setApprovals] = useState([])
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 })
  const [selectedApproval, setSelectedApproval] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [comment, setComment] = useState('')
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [loading, setLoading] = useState(true)

  const canApprove = hasPermission('campaign.approve')

  useEffect(() => {
    fetchApprovals()
    fetchStats()
  }, [])

  const fetchApprovals = async () => {
    try {
      setLoading(true)
      const response = await approvalsAPI.getAll({ status: 'pending' })
      const data = Array.isArray(response.data) ? response.data : []
      setApprovals(data)
    } catch (error) {
      console.error('Failed to fetch approvals:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await approvalsAPI.getStats()
      setStats(response.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const handleViewApproval = (approval) => {
    setSelectedApproval(approval)
    setComment('')
    setIsModalOpen(true)
  }

  const handleApprove = async () => {
    try {
      await approvalsAPI.approve(selectedApproval.id, { comments: comment || 'Approved' })
      setToast({ show: true, type: 'success', message: 'Request approved successfully!' })
      setIsModalOpen(false)
      fetchApprovals()
      fetchStats()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to approve' })
    }
  }

  const handleReject = async () => {
    if (!comment) {
      setToast({ show: true, type: 'error', message: 'Please provide a reason for rejection' })
      return
    }

    try {
      await approvalsAPI.reject(selectedApproval.id, { comments: comment })
      setToast({ show: true, type: 'success', message: 'Request rejected' })
      setIsModalOpen(false)
      fetchApprovals()
      fetchStats()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to reject' })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Approval Management</h1>
        <p className="text-sm text-gray-500 mt-1">Review and approve campaigns</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <div className="text-center">
            <ClockIcon className="mx-auto h-8 w-8 text-yellow-500" />
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats.pending || 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Pending Review</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <CheckCircleIcon className="mx-auto h-8 w-8 text-green-500" />
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats.approved || 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Approved</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <XCircleIcon className="mx-auto h-8 w-8 text-red-500" />
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats.rejected || 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Rejected</p>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        {approvals.map((approval) => {
          return (
            <Card key={approval.id} hover>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-gray-900">{approval.itemName}</h3>
                    <Badge variant="warning">{approval.type}</Badge>
                    <Badge variant="info">{approval.status}</Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Requested By</p>
                      <p className="text-sm font-medium text-gray-900">{approval.requestedByName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Created</p>
                      <p className="text-sm font-medium text-gray-900">{formatDateTime(approval.createdAt)}</p>
                    </div>
                    {approval.description && (
                      <div className="col-span-2">
                        <p className="text-sm text-gray-500">Description</p>
                        <p className="text-sm font-medium text-gray-900">{approval.description}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="ml-4">
                  {canApprove && approval.status === 'pending' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleViewApproval(approval)}
                    >
                      Review
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )
        })}

        {approvals.length === 0 && (
          <Card>
            <div className="text-center py-12">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">No requests pending approval</p>
            </div>
          </Card>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Review Request"
        size="lg"
        footer={
          canApprove && (
            <>
              <Button variant="danger" onClick={handleReject}>
                Reject
              </Button>
              <Button variant="success" onClick={handleApprove}>
                Approve
              </Button>
            </>
          )
        }
      >
        {selectedApproval && (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700">Name</h4>
              <p className="text-sm text-gray-900 mt-1">{selectedApproval.itemName}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700">Type</h4>
              <p className="text-sm text-gray-900 mt-1">{selectedApproval.type}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700">Requested By</h4>
              <p className="text-sm text-gray-900 mt-1">{selectedApproval.requestedByName}</p>
            </div>

            {selectedApproval.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-700">Description</h4>
                <p className="text-sm text-gray-900 mt-1">{selectedApproval.description}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Comment {canApprove && '(Required for rejection)'}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Add a comment..."
                className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 px-3 py-2 text-sm"
              />
            </div>

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                {canApprove
                  ? 'Once approved, this request will be processed immediately.'
                  : 'You do not have permission to approve requests.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default Approvals
