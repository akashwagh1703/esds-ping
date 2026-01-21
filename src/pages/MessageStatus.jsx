import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Toast from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import MessageStatusBadge from '../components/MessageStatusBadge'
import { messagesAPI } from '../services/api'
import { formatDateTime, formatPhoneNumber } from '../utils/helpers'
import { ChatBubbleLeftRightIcon, ArrowPathIcon } from '@heroicons/react/24/outline'

const MessageStatus = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [retrying, setRetrying] = useState(null)

  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [])

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const response = await messagesAPI.getAll()
      setMessages(response.data || [])
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = async (messageId) => {
    setRetrying(messageId)
    try {
      await messagesAPI.resend(messageId)
      setToast({ show: true, type: 'success', message: 'Message resent successfully' })
      fetchMessages()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to resend message' })
    } finally {
      setRetrying(null)
    }
  }

  const filteredMessages = messages.filter(m => {
    if (filter === 'all') return true
    return m.status === filter
  })

  const stats = {
    total: messages.length,
    sent: messages.filter(m => m.status === 'SENT').length,
    delivered: messages.filter(m => m.status === 'DELIVERED').length,
    read: messages.filter(m => m.status === 'READ').length,
    failed: messages.filter(m => m.status === 'FAILED').length,
    pending: messages.filter(m => m.status === 'PENDING').length
  }

  const columns = [
    {
      header: 'Recipient',
      accessor: 'contactId',
      render: (value, row) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{row.contact?.name || 'Unknown'}</div>
          <div className="text-xs text-gray-500">{formatPhoneNumber(row.contact?.phone || 'N/A')}</div>
        </div>
      )
    },
    {
      header: 'Template',
      accessor: 'templateId',
      render: (value, row) => (
        <span className="text-sm text-gray-900">{row.template?.name || `Template #${value}`}</span>
      )
    },
    {
      header: 'Campaign',
      accessor: 'campaignId',
      render: (value, row) => (
        <span className="text-sm text-gray-500">{row.campaign?.name || 'Direct Message'}</span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value) => <MessageStatusBadge status={value} />
    },
    {
      header: 'Sent At',
      accessor: 'createdAt',
      render: (value) => <span className="text-sm text-gray-500">{formatDateTime(value)}</span>
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (value, row) => (
        row.status === 'FAILED' && (
          <Button
            size="sm"
            variant="outline"
            icon={<ArrowPathIcon className="h-4 w-4" />}
            onClick={() => handleRetry(value)}
            disabled={retrying === value}
          >
            {retrying === value ? 'Retrying...' : 'Retry'}
          </Button>
        )
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Message Status</h1>
        <p className="text-sm text-gray-500 mt-1">Track delivery status of all messages</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500 mt-1">Total</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.sent}</p>
            <p className="text-xs text-gray-500 mt-1">Sent</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.delivered}</p>
            <p className="text-xs text-gray-500 mt-1">Delivered</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-500">{stats.read}</p>
            <p className="text-xs text-gray-500 mt-1">Read</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
            <p className="text-xs text-gray-500 mt-1">Failed</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-xs text-gray-500 mt-1">Pending</p>
          </div>
        </Card>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filter === 'all' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({stats.total})
        </Button>
        <Button
          variant={filter === 'SENT' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('SENT')}
        >
          Sent ({stats.sent})
        </Button>
        <Button
          variant={filter === 'DELIVERED' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('DELIVERED')}
        >
          Delivered ({stats.delivered})
        </Button>
        <Button
          variant={filter === 'READ' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('READ')}
        >
          Read ({stats.read})
        </Button>
        <Button
          variant={filter === 'FAILED' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('FAILED')}
        >
          Failed ({stats.failed})
        </Button>
        <Button
          variant={filter === 'PENDING' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('PENDING')}
        >
          Pending ({stats.pending})
        </Button>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading messages..." />
        ) : filteredMessages.length === 0 ? (
          <EmptyState
            icon={<ChatBubbleLeftRightIcon className="h-16 w-16 text-gray-400" />}
            title="No messages found"
            description={filter === 'all' ? 'No messages have been sent yet' : `No ${filter.toLowerCase()} messages`}
          />
        ) : (
          <Table columns={columns} data={filteredMessages} />
        )}
      </Card>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default MessageStatus
