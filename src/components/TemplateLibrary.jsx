import { useState } from 'react'
import Button from './Button'
import { XMarkIcon, MagnifyingGlassIcon, SparklesIcon } from '@heroicons/react/24/outline'

const TemplateLibrary = ({ onSelect, onClose, isOpen }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  if (!isOpen) return null

  const categories = ['All', 'Welcome', 'Promotional', 'Reminder', 'Confirmation', 'Support', 'Follow-up']

  const templates = [
    {
      id: 1,
      name: 'Welcome New Customer',
      category: 'Welcome',
      message: 'Hi {{name}}! 👋 Welcome to {{company}}! We\'re thrilled to have you. If you need any help, just reply to this message.',
      variables: ['name', 'company'],
      icon: '👋'
    },
    {
      id: 2,
      name: 'Order Confirmation',
      category: 'Confirmation',
      message: 'Hi {{name}}! 🛍️ Your order #{{order_id}} has been confirmed. Total: {{amount}}. Expected delivery: {{delivery_date}}.',
      variables: ['name', 'order_id', 'amount', 'delivery_date'],
      icon: '✅'
    },
    {
      id: 3,
      name: 'Appointment Reminder',
      category: 'Reminder',
      message: 'Hi {{name}}, this is a reminder for your appointment on {{date}} at {{time}}. Location: {{location}}. Reply to confirm.',
      variables: ['name', 'date', 'time', 'location'],
      icon: '📅'
    },
    {
      id: 4,
      name: 'Flash Sale Alert',
      category: 'Promotional',
      message: '🎉 FLASH SALE! Hi {{name}}, get {{discount}}% off on {{product}} for the next {{hours}} hours! Shop now: {{link}}',
      variables: ['name', 'discount', 'product', 'hours', 'link'],
      icon: '🔥'
    },
    {
      id: 5,
      name: 'Payment Reminder',
      category: 'Reminder',
      message: 'Hi {{name}}, your payment of {{amount}} is due on {{due_date}}. Pay now to avoid late fees: {{payment_link}}',
      variables: ['name', 'amount', 'due_date', 'payment_link'],
      icon: '💳'
    },
    {
      id: 6,
      name: 'Shipping Update',
      category: 'Confirmation',
      message: 'Hi {{name}}! 📦 Your order #{{order_id}} has been shipped! Track it here: {{tracking_link}}. Estimated arrival: {{eta}}',
      variables: ['name', 'order_id', 'tracking_link', 'eta'],
      icon: '🚚'
    },
    {
      id: 7,
      name: 'Feedback Request',
      category: 'Follow-up',
      message: 'Hi {{name}}! We hope you enjoyed {{product}}. Could you spare a minute to rate your experience? {{feedback_link}}',
      variables: ['name', 'product', 'feedback_link'],
      icon: '⭐'
    },
    {
      id: 8,
      name: 'Support Ticket Update',
      category: 'Support',
      message: 'Hi {{name}}, your support ticket #{{ticket_id}} has been updated. Status: {{status}}. View details: {{link}}',
      variables: ['name', 'ticket_id', 'status', 'link'],
      icon: '🎫'
    },
    {
      id: 9,
      name: 'Birthday Wishes',
      category: 'Promotional',
      message: '🎂 Happy Birthday {{name}}! 🎉 Here\'s a special gift: {{discount}}% off your next purchase. Use code: {{code}}',
      variables: ['name', 'discount', 'code'],
      icon: '🎂'
    },
    {
      id: 10,
      name: 'Event Invitation',
      category: 'Promotional',
      message: 'Hi {{name}}! You\'re invited to {{event_name}} on {{date}} at {{venue}}. RSVP here: {{rsvp_link}}',
      variables: ['name', 'event_name', 'date', 'venue', 'rsvp_link'],
      icon: '🎪'
    },
    {
      id: 11,
      name: 'Abandoned Cart',
      category: 'Follow-up',
      message: 'Hi {{name}}, you left {{items}} in your cart! Complete your purchase now and get {{discount}}% off: {{cart_link}}',
      variables: ['name', 'items', 'discount', 'cart_link'],
      icon: '🛒'
    },
    {
      id: 12,
      name: 'Service Booking Confirmation',
      category: 'Confirmation',
      message: 'Hi {{name}}! Your {{service}} booking is confirmed for {{date}} at {{time}}. Location: {{address}}. See you soon!',
      variables: ['name', 'service', 'date', 'time', 'address'],
      icon: '📋'
    }
  ]

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleUseTemplate = (template) => {
    onSelect({
      name: template.name,
      bodyText: template.message,
      category: 'UTILITY',
      language: 'en',
      status: 'DRAFT',
      headerType: 'NONE',
      buttons: [],
      variables: template.variables
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-wati-green to-wati-green-dark p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <SparklesIcon className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">Template Library</h2>
                <p className="text-white/90 text-sm">Choose a pre-built template to get started quickly</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="px-6 py-4 border-b overflow-x-auto">
          <div className="flex gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-wati-green text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No templates found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all hover:border-wati-green group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{template.icon}</span>
                      <div>
                        <h3 className="font-bold text-gray-900 group-hover:text-wati-green transition-colors">
                          {template.name}
                        </h3>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {template.category}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {template.message}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {template.variables.slice(0, 3).map((variable) => (
                        <span
                          key={variable}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded"
                        >
                          {'{{'}{variable}{'}}'}
                        </span>
                      ))}
                      {template.variables.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{template.variables.length - 3} more
                        </span>
                      )}
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleUseTemplate(template)}
                    >
                      Use Template
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t rounded-b-2xl">
          <p className="text-sm text-gray-600 text-center">
            💡 Tip: You can customize any template after selecting it
          </p>
        </div>
      </div>
    </div>
  )
}

export default TemplateLibrary
