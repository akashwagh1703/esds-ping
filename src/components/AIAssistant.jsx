import { useState, Fragment, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Transition } from '@headlessui/react'
import { SparklesIcon, XMarkIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline'
import Button from './Button'
import clsx from 'clsx'
import { useAuth } from '../context/AuthContext'
import aiService from '../services/aiService'

const AIAssistant = ({ isOpen, onClose, onSuggestionApply }) => {
  const { hasPermission } = useAuth()
  const location = useLocation()
  const [messages, setMessages] = useState([
    {
      type: 'ai',
      content: '👋 Hi! I\'m your ESDS Ping AI Assistant. I can help you with campaigns, templates, contacts, and all portal features. What would you like to know?'
    }
  ])
  const [input, setInput] = useState('')
  const [pendingAction, setPendingAction] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(true)

  const canUseAI = hasPermission('ai.use')

  // Get current page context
  const getPageContext = () => {
    const path = location.pathname
    if (path.includes('/campaigns')) return 'User is on Campaigns page'
    if (path.includes('/templates')) return 'User is on Templates page'
    if (path.includes('/contacts')) return 'User is on Contacts page'
    if (path.includes('/contact-groups')) return 'User is on Contact Groups page'
    if (path.includes('/inbox')) return 'User is on Inbox page'
    if (path.includes('/message-status')) return 'User is on Message Status page'
    if (path.includes('/reports')) return 'User is on Reports page'
    if (path.includes('/settings')) return 'User is on Settings page'
    if (path.includes('/notifications')) return 'User is on Notifications page'
    return 'User is on Dashboard'
  }

  if (!canUseAI) return null

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = { type: 'user', content: input }
    setMessages([...messages, userMessage])
    const userInput = input
    setInput('')
    setIsLoading(true)

    // Show typing indicator
    setMessages(prev => [...prev, { type: 'ai', content: 'Thinking...', isTyping: true }])

    try {
      const pageContext = getPageContext()
      const response = await aiService.chat(userInput, pageContext)
      
      if (response.needsConfirmation) {
        // Action detected - show confirmation
        setPendingAction(response.action)
        setMessages(prev => [
          ...prev.filter(m => !m.isTyping),
          { type: 'ai', content: response.reply, needsConfirmation: true }
        ])
      } else {
        // Check if response is about contacts or groups
        const isContactRelated = userInput.toLowerCase().includes('contact') || 
                                 userInput.toLowerCase().includes('group') ||
                                 response.reply.toLowerCase().includes('contact') ||
                                 response.reply.toLowerCase().includes('group')
        
        // Regular response
        setMessages(prev => [
          ...prev.filter(m => !m.isTyping),
          { 
            type: 'ai', 
            content: response.reply,
            showActionButtons: isContactRelated
          }
        ])
      }
    } catch (error) {
      setMessages(prev => [
        ...prev.filter(m => !m.isTyping),
        { type: 'ai', content: 'Sorry, I encountered an error. Please try again.' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmAction = async () => {
    if (!pendingAction) return
    
    setIsLoading(true)
    setMessages(prev => [...prev, { type: 'ai', content: 'Executing action...', isTyping: true }])

    try {
      const result = await aiService.executeAction(pendingAction)
      setMessages(prev => [
        ...prev.filter(m => !m.isTyping),
        { type: 'ai', content: result.message || 'Action completed successfully!' }
      ])
      setPendingAction(null)
    } catch (error) {
      setMessages(prev => [
        ...prev.filter(m => !m.isTyping),
        { type: 'ai', content: `❌ Failed to execute action: ${error.message}` }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelAction = () => {
    setPendingAction(null)
    setMessages(prev => [...prev, { type: 'ai', content: 'Action cancelled.' }])
  }

  const handleQuickAction = (actionText) => {
    setInput(actionText)
    setShowQuickActions(false)
  }

  const getContextualSuggestions = () => {
    const path = location.pathname
    if (path.includes('/contacts')) {
      return [
        { icon: '👤', text: 'Create contact ', label: 'Add New Contact' },
        { icon: '📎', text: 'How do I import contacts from Excel?', label: 'Import Contacts' }
      ]
    }
    if (path.includes('/contact-groups')) {
      return [
        { icon: '👥', text: 'Create group ', label: 'Create New Group' },
        { icon: '➕', text: 'Add contacts ', label: 'Add Contacts to Group' }
      ]
    }
    if (path.includes('/campaigns')) {
      return [
        { icon: '📢', text: 'How do I create a campaign?', label: 'Create Campaign Help' },
        { icon: '👥', text: 'Create group ', label: 'Create Target Group' }
      ]
    }
    return [
      { icon: '👤', text: 'Create contact ', label: 'Create Contact' },
      { icon: '👥', text: 'Create group ', label: 'Create Group' },
      { icon: '➕', text: 'Add contacts ', label: 'Add to Group' }
    ]
  }

  const handleApplySuggestion = (suggestion) => {
    if (onSuggestionApply) {
      onSuggestionApply(suggestion)
      onClose()
    }
  }

  return (
    <Transition
      show={isOpen}
      as={Fragment}
      enter="transform transition ease-out duration-300"
      enterFrom="translate-x-full"
      enterTo="translate-x-0"
      leave="transform transition ease-in duration-200"
      leaveFrom="translate-x-0"
      leaveTo="translate-x-full"
    >
      <div className="fixed top-16 right-0 bottom-0 w-[450px] bg-white shadow-2xl flex flex-col border-l border-wati-border/50 z-20 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-wati-border/50 bg-gradient-to-r from-wati-green via-wati-green to-wati-green-dark text-white shadow-md relative overflow-hidden">
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 -left-4 w-24 h-24 bg-white rounded-full mix-blend-overlay filter blur-xl animate-pulse" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white rounded-full mix-blend-overlay filter blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <SparklesIcon className="h-6 w-6 animate-pulse" />
            <h3 className="font-bold text-lg tracking-tight">AI Assistant</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/90 hover:text-white transition-all duration-200 p-1.5 rounded-lg hover:bg-white/20 active:scale-95 relative z-10"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-custom bg-gradient-to-b from-white to-gray-50/30">
          {/* Quick Action Buttons */}
          {showQuickActions && messages.length === 1 && (
            <div className="bg-gradient-to-r from-wati-green/5 to-blue-50 rounded-xl p-4 border border-wati-green/20 animate-slide-up">
              <p className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-lg">⚡</span> Quick Actions
              </p>
              <div className="grid grid-cols-1 gap-2">
                {getContextualSuggestions().map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickAction(suggestion.text)}
                    className="text-left px-4 py-2.5 bg-white hover:bg-wati-green/5 rounded-lg border border-wati-border/30 hover:border-wati-green/40 transition-all text-sm text-gray-700 hover:text-wati-green font-medium flex items-center gap-2 group"
                  >
                    <span className="text-base group-hover:scale-110 transition-transform">{suggestion.icon}</span>
                    <span>{suggestion.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3 italic">
                💡 Click to start, or type your own command
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={clsx(
                'flex animate-slide-up',
                message.type === 'user' ? 'justify-end' : 'justify-start'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className={clsx(
                  'max-w-[85%] rounded-2xl px-5 py-3 shadow-sm',
                  message.type === 'user'
                    ? 'bg-gradient-to-r from-wati-green to-wati-green-dark text-white shadow-wati-green/20'
                    : 'bg-white border border-wati-border/50 text-gray-900'
                )}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                
                {/* Action Confirmation Buttons */}
                {message.needsConfirmation && pendingAction && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={handleConfirmAction}
                      disabled={isLoading}
                      className="flex-1 px-4 py-2 bg-wati-green text-white rounded-lg text-sm font-semibold hover:bg-wati-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ✅ Confirm
                    </button>
                    <button
                      onClick={handleCancelAction}
                      disabled={isLoading}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ❌ Cancel
                    </button>
                  </div>
                )}

                {/* Action Buttons After Contact/Group Responses */}
                {message.showActionButtons && (
                  <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                    <p className="text-xs text-gray-600 font-semibold mb-2">⚡ Try these actions:</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleQuickAction('Create contact ')}
                        className="px-3 py-1.5 bg-wati-green/10 hover:bg-wati-green/20 text-wati-green rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                      >
                        <span>👤</span> Create Contact
                      </button>
                      <button
                        onClick={() => handleQuickAction('Create group ')}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                      >
                        <span>👥</span> Create Group
                      </button>
                    </div>
                  </div>
                )}

                {message.suggestions && (
                  <div className="mt-4 space-y-2.5">
                    {message.suggestions.map((suggestion, idx) => (
                      <div
                        key={idx}
                        className="group p-3 bg-wati-green/5 hover:bg-wati-green/10 rounded-xl border border-wati-border/30 hover:border-wati-green/40 transition-all duration-200 hover:shadow-md"
                      >
                        <p className="text-xs text-gray-700 leading-relaxed mb-2">{suggestion}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs font-semibold text-wati-green hover:text-wati-green-dark transition-colors"
                          onClick={() => handleApplySuggestion(suggestion)}
                        >
                          Apply Template
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-wati-border/50 bg-white shadow-lg">
          <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl mb-4 border border-yellow-200/50">
            <p className="text-xs text-yellow-800 leading-relaxed font-medium">
              ⚡ AI provides suggestions only. Review all content before use.
            </p>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask AI anything..."
              className="flex-1 px-4 py-3 text-sm border border-wati-border/50 rounded-xl focus:ring-2 focus:ring-wati-green/50 focus:border-wati-green transition-all duration-200 outline-none shadow-sm hover:border-wati-green/30"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={clsx(
                "px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center gap-2 shadow-md",
                input.trim()
                  ? "bg-gradient-to-r from-wati-green to-wati-green-dark text-white hover:shadow-lg hover:scale-105 active:scale-95"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              )}
            >
              <PaperAirplaneIcon className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  )
}

export default AIAssistant
