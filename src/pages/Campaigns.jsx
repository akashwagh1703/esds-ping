import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Badge from '../components/Badge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import AICampaignWizard from '../components/AICampaignWizard'
import { campaignsAPI } from '../services/api'
import { formatDate, formatDateTime } from '../utils/helpers'
import { PlusIcon, EyeIcon, PaperAirplaneIcon, MegaphoneIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'

const Campaigns = () => {
  const { hasPermission } = useAuth()
  const navigate = useNavigate()
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(false)
  const [showAIWizard, setShowAIWizard] = useState(false)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    setLoading(true)
    try {
      const response = await campaignsAPI.getAll()
      const data = Array.isArray(response.data) ? response.data : []
      setCampaigns(data)
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  const canCreateCampaign = hasPermission('campaign.create')

  const handleAICampaignCreated = (campaignData) => {
    navigate('/campaigns/create', { state: { aiGenerated: campaignData } })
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

  const columns = [
    {
      header: 'Campaign',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">ID: {row.id}</div>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value) => <Badge variant={getStatusColor(value)}>{value}</Badge>
    },
    {
      header: 'Recipients',
      accessor: 'totalRecipients',
      render: (value) => <span className="text-sm text-gray-900">{value?.toLocaleString() || 0}</span>
    },
    {
      header: 'Sent / Delivered / Read',
      accessor: 'sentCount',
      render: (value, row) => (
        <div className="text-sm text-gray-900">
          <div>{row.sentCount || 0} / {row.deliveredCount || 0} / {row.readCount || 0}</div>
          {row.failedCount > 0 && (
            <div className="text-xs text-red-600">{row.failedCount} failed</div>
          )}
        </div>
      )
    },
    {
      header: 'Scheduled',
      accessor: 'scheduledAt',
      render: (value) => (
        <span className="text-sm text-gray-500">
          {value ? formatDateTime(value) : 'Not scheduled'}
        </span>
      )
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      render: (value) => <span className="text-sm text-gray-500">{formatDateTime(value)}</span>
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (value, row) => (
        <Button
          size="sm"
          variant="outline"
          icon={<EyeIcon className="h-4 w-4" />}
          onClick={() => navigate(`/campaigns/${value}`)}
        >
          View
        </Button>
      )
    }
  ]

  const statusCounts = {
    total: campaigns.length,
    draft: campaigns.filter(c => c.status === 'DRAFT').length,
    scheduled: campaigns.filter(c => c.status === 'SCHEDULED').length,
    running: campaigns.filter(c => c.status === 'RUNNING').length,
    completed: campaigns.filter(c => c.status === 'COMPLETED').length
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-wati-text">Your Message Campaigns</h1>
          <p className="text-sm text-wati-text-light mt-1">Send messages to your customers</p>
        </div>
        {canCreateCampaign && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              icon={<SparklesIcon className="h-5 w-5" />}
              onClick={() => setShowAIWizard(true)}
              title="Let AI create your campaign"
            >
              AI Wizard
            </Button>
            <Button
              variant="primary"
              icon={<PaperAirplaneIcon className="h-5 w-5" />}
              onClick={() => navigate('/campaigns/create')}
              title="Create a new message campaign"
            >
              Send Messages
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-wati-text">{statusCounts.total}</p>
            <p className="text-xs text-wati-text-light mt-1">Total</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-wati-text-light">{statusCounts.draft}</p>
            <p className="text-xs text-wati-text-light mt-1">Draft</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-esds-blue">{statusCounts.scheduled}</p>
            <p className="text-xs text-wati-text-light mt-1">Scheduled</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-esds-blue">{statusCounts.running}</p>
            <p className="text-xs text-wati-text-light mt-1">Running</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-esds-green">{statusCounts.completed}</p>
            <p className="text-xs text-wati-text-light mt-1">Completed</p>
          </div>
        </Card>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading your campaigns..." />
        ) : campaigns.length === 0 ? (
          <EmptyState
            icon={<MegaphoneIcon className="h-16 w-16 text-gray-400" />}
            title="No campaigns yet"
            description="Start reaching your customers by creating your first message campaign"
            actionLabel="Create First Campaign"
            onAction={() => navigate('/campaigns/create')}
            secondaryActionLabel="Browse Templates"
            onSecondaryAction={() => navigate('/templates')}
          />
        ) : (
          <Table columns={columns} data={campaigns} />
        )}
      </Card>

      <AICampaignWizard
        isOpen={showAIWizard}
        onClose={() => setShowAIWizard(false)}
        onCampaignCreated={handleAICampaignCreated}
      />
    </div>
  )
}

export default Campaigns
