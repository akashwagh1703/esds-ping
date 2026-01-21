import { useState, useEffect, useRef } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import MessageBubble from '../components/MessageBubble'
import Toast from '../components/Toast'
import { inboxAPI } from '../services/api'
import { formatDistanceToNow, formatPhoneNumber } from '../utils/helpers'
import { 
  ChatBubbleLeftRightIcon, 
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline'

const Inbox = () => {
  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [messageText, setMessageText] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const messagesEndRef = useRef(null)

  useEffect(() => {
    fetchConversations()
    const interval = setInterval(fetchConversations, 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [filter])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id)
    }
  }, [selectedConversation])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchConversations = async () => {
    try {
      const response = await inboxAPI.getConversations({ filter })
      setConversations(response.data || [])
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (conversationId) => {
    setLoadingMessages(true)
    try {
      const response = await inboxAPI.getMessages(conversationId)
      setMessages(response.data || [])
      
      // Mark as read
      await inboxAPI.markAsRead(conversationId)
      fetchConversations() // Refresh to update unread count
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoadingMessages(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageText.trim() || !selectedConversation) return

    setSending(true)
    try {
      await inboxAPI.sendMessage(selectedConversation.id, {
        content: messageText,
        type: 'text'
      })
      
      setMessageText('')
      fetchMessages(selectedConversation.id)
      setToast({ show: true, type: 'success', message: 'Message sent' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to send message' })
    } finally {
      setSending(false)
    }
  }

  const handleArchive = async (conversationId) => {
    try {
      await inboxAPI.archiveConversation(conversationId)
      setToast({ show: true, type: 'success', message: 'Conversation archived' })
      fetchConversations()
      if (selectedConversation?.id === conversationId) {
        setSelectedConversation(null)
        setMessages([])
      }
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to archive' })
    }
  }

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         conv.contact?.phone?.includes(searchQuery)
    return matchesSearch
  })

  const unreadCount = conversations.filter(c => c.unreadCount > 0).length

  if (loading) {
    return <LoadingSpinner message="Loading inbox..." />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
        <p className="text-sm text-gray-500 mt-1">
          {unreadCount > 0 ? `${unreadCount} unread conversation${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-250px)]">
        {/* Conversation List */}
        <div className="col-span-4">
          <Card className="h-full flex flex-col">
            <div className="p-4 border-b">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  variant={filter === 'all' ? 'primary' : 'ghost'}
                  onClick={() => setFilter('all')}
                >
                  All
                </Button>
                <Button
                  size="sm"
                  variant={filter === 'unread' ? 'primary' : 'ghost'}
                  onClick={() => setFilter('unread')}
                >
                  Unread
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No conversations</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedConversation?.id === conv.id ? 'bg-blue-50' : ''
                    } ${conv.unreadCount > 0 ? 'bg-blue-50/50' : ''}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-medium text-gray-900 truncate ${
                            conv.unreadCount > 0 ? 'font-semibold' : ''
                          }`}>
                            {conv.contact?.name || 'Unknown'}
                          </p>
                          {conv.unreadCount > 0 && (
                            <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold text-white bg-blue-500 rounded-full">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{formatPhoneNumber(conv.contact?.phone)}</p>
                        <p className="text-sm text-gray-600 truncate mt-1">
                          {conv.lastMessage?.content || 'No messages yet'}
                        </p>
                      </div>
                      <div className="text-xs text-gray-400 ml-2">
                        {conv.lastMessage && formatDistanceToNow(conv.lastMessage.createdAt)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Message Thread */}
        <div className="col-span-8">
          <Card className="h-full flex flex-col">
            {selectedConversation ? (
              <>
                {/* Header */}
                <div className="p-4 border-b flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {selectedConversation.contact?.name || 'Unknown'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {formatPhoneNumber(selectedConversation.contact?.phone)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<ArchiveBoxIcon className="h-4 w-4" />}
                    onClick={() => handleArchive(selectedConversation.id)}
                  >
                    Archive
                  </Button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-full">
                      <LoadingSpinner message="Loading messages..." />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <EmptyState
                        icon={<ChatBubbleLeftRightIcon className="h-12 w-12 text-gray-400" />}
                        title="No messages yet"
                        description="Start the conversation by sending a message"
                      />
                    </div>
                  ) : (
                    <>
                      {messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          message={message}
                          isSent={message.direction === 'outbound'}
                        />
                      ))}
                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>

                {/* Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t bg-white">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={sending}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      icon={<PaperAirplaneIcon className="h-5 w-5" />}
                      disabled={sending || !messageText.trim()}
                    >
                      {sending ? 'Sending...' : 'Send'}
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <EmptyState
                  icon={<ChatBubbleLeftRightIcon className="h-16 w-16 text-gray-400" />}
                  title="Select a conversation"
                  description="Choose a conversation from the list to start messaging"
                />
              </div>
            )}
          </Card>
        </div>
      </div>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default Inbox
