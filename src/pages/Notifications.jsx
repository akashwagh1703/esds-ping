import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Toast from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { notificationsAPI } from '../services/api'
import { formatDistanceToNow } from '../utils/helpers'
import { BellIcon, TrashIcon, CheckIcon } from '@heroicons/react/24/outline'

const Notifications = () => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, unread, read
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const response = await notificationsAPI.getAll()
      setNotifications(response.data || [])
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load notifications' })
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id)
      fetchNotifications()
      setToast({ show: true, type: 'success', message: 'Marked as read' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to mark as read' })
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead()
      fetchNotifications()
      setToast({ show: true, type: 'success', message: 'All notifications marked as read' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to mark all as read' })
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this notification?')) return

    try {
      await notificationsAPI.delete(id)
      fetchNotifications()
      setToast({ show: true, type: 'success', message: 'Notification deleted' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to delete notification' })
    }
  }

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id)
    }

    // Navigate based on notification type
    if (notification.type === 'campaign' && notification.campaignId) {
      navigate(`/campaigns/${notification.campaignId}`)
    } else if (notification.type === 'template' && notification.templateId) {
      navigate('/templates')
    } else if (notification.type === 'approval') {
      navigate('/approvals')
    }
  }

  const getNotificationIcon = (type) => {
    const icons = {
      campaign: '📢',
      template: '📝',
      approval: '✅',
      system: '⚙️',
      message: '💬'
    }
    return icons[type] || '🔔'
  }

  const getTypeColor = (type) => {
    const colors = {
      campaign: 'blue',
      template: 'purple',
      approval: 'green',
      system: 'gray',
      message: 'indigo'
    }
    return colors[type] || 'gray'
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead
    if (filter === 'read') return n.isRead
    return true
  })

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            icon={<CheckIcon className="h-5 w-5" />}
            onClick={handleMarkAllAsRead}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </Button>
        <Button
          variant={filter === 'unread' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </Button>
        <Button
          variant={filter === 'read' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setFilter('read')}
        >
          Read ({notifications.length - unreadCount})
        </Button>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading notifications..." />
        ) : filteredNotifications.length === 0 ? (
          <EmptyState
            icon={<BellIcon className="h-16 w-16 text-gray-400" />}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
            description={filter === 'unread' ? 'All caught up! You have no unread notifications.' : 'You have no notifications yet.'}
          />
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 hover:bg-gray-50 transition-colors ${
                  !notification.isRead ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl flex-shrink-0">{getNotificationIcon(notification.type)}</span>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div
                        onClick={() => handleNotificationClick(notification)}
                        className="flex-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`text-sm ${!notification.isRead ? 'font-semibold' : 'font-medium'} text-gray-900`}>
                            {notification.title}
                          </h3>
                          <Badge variant={getTypeColor(notification.type)} size="sm">
                            {notification.type}
                          </Badge>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {formatDistanceToNow(notification.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!notification.isRead && (
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={<CheckIcon className="h-4 w-4" />}
                            onClick={() => handleMarkAsRead(notification.id)}
                            title="Mark as read"
                          />
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<TrashIcon className="h-4 w-4" />}
                          onClick={() => handleDelete(notification.id)}
                          className="text-red-600 hover:text-red-700"
                          title="Delete"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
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

export default Notifications
