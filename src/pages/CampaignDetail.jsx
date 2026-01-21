import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Toast from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import MessageStatusBadge from '../components/MessageStatusBadge'
import { campaignsAPI, messagesAPI } from '../services/api'
import { formatDateTime, formatPhoneNumber } from '../utils/helpers'
import { ArrowLeftIcon, PlayIcon } from '@heroicons/react/24/outline'

const CampaignDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [campaign, setCampaign] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState(false)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })

  useEffect(() => {
    fetchCampaign()
    fetchMessages()
  }, [id])

  const fetchCampaign = async () => {
    setLoading(true)
    try {
      const response = await campaignsAPI.getById(id)
      setCampaign(response.data)
    } catch (error) {
      console.error('Failed to fetch campaign:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await messagesAPI.getAll({ campaignId: id })
      setMessages(response.data || [])
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      DRAFT: 'gray',
      SCHEDULED: 'blue',
      RUNNING: 'indigo',
      COMPLETED: 'green',
      PAUSED: 'yellow',
      FAILED: 'red'
    }
    return colors[status] || 'gray'
  }

  const handleExecuteCampaign = async () => {
    const audienceText = campaign.audienceType === 'group' 
      ? `${campaign.totalRecipients} contact(s) in the selected group`
      : campaign.audienceType === 'upload'
      ? `${campaign.totalRecipients} uploaded contact(s)`
      : `all ${campaign.totalRecipients} contact(s)`
    
    if (!confirm(`Send messages to ${audienceText} now?`)) return

    setExecuting(true)
    try {
      const response = await campaignsAPI.execute(id)
      setToast({ show: true, type: 'success', message: response.message || 'Campaign executed!' })
      fetchCampaign()
      fetchMessages()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to execute campaign' })
    } finally {
      setExecuting(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading campaign..." />
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Campaign not found</p>
        <Button variant="primary" onClick={() => navigate('/campaigns')} className="mt-4">
          Back to Campaigns
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            icon={<ArrowLeftIcon className="h-5 w-5" />}
            onClick={() => navigate('/campaigns')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
            <p className="text-sm text-gray-500 mt-1">Campaign Details</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={getStatusColor(campaign.status)}>{campaign.status}</Badge>
          {(campaign.status === 'DRAFT' || campaign.status === 'SCHEDULED') && (
            <Button
              variant="primary"
              icon={<PlayIcon className="h-5 w-5" />}
              onClick={handleExecuteCampaign}
              disabled={executing}
            >
              {executing ? 'Sending...' : 'Send Messages'}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">{campaign.totalRecipients || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Total Recipients</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{campaign.sentCount || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Sent</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{campaign.deliveredCount || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Delivered</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-600">{campaign.failedCount || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Failed</p>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b">
            <span className="text-sm font-medium text-gray-700">Campaign ID</span>
            <span className="text-sm text-gray-900">{campaign.id}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-sm font-medium text-gray-700">Template ID</span>
            <span className="text-sm text-gray-900">{campaign.templateId}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-sm font-medium text-gray-700">Audience Type</span>
            <span className="text-sm text-gray-900">
              {campaign.audienceType === 'group' ? 'Contact Group' : 
               campaign.audienceType === 'upload' ? 'Uploaded Contacts' : 
               'All Contacts'}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-sm font-medium text-gray-700">Created At</span>
            <span className="text-sm text-gray-900">{formatDateTime(campaign.createdAt)}</span>
          </div>
          {campaign.scheduledAt && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm font-medium text-gray-700">Scheduled At</span>
              <span className="text-sm text-gray-900">{formatDateTime(campaign.scheduledAt)}</span>
            </div>
          )}
          {campaign.startedAt && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm font-medium text-gray-700">Started At</span>
              <span className="text-sm text-gray-900">{formatDateTime(campaign.startedAt)}</span>
            </div>
          )}
          {campaign.completedAt && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm font-medium text-gray-700">Completed At</span>
              <span className="text-sm text-gray-900">{formatDateTime(campaign.completedAt)}</span>
            </div>
          )}
        </div>
      </Card>

      {messages.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Messages</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipient</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sent At</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {messages.slice(0, 10).map((message) => (
                  <tr key={message.id}>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{message.contact?.name || 'Unknown'}</div>
                      <div className="text-xs text-gray-500">{formatPhoneNumber(message.contact?.phone || 'N/A')}</div>
                    </td>
                    <td className="px-4 py-3">
                      <MessageStatusBadge status={message.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDateTime(message.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {messages.length > 10 && (
            <div className="mt-4 text-center">
              <Button variant="outline" onClick={() => navigate('/message-status')}>
                View All {messages.length} Messages
              </Button>
            </div>
          )}
        </Card>
      )}

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default CampaignDetail
