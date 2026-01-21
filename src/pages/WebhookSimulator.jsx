import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Select from '../components/Select'
import Toast from '../components/Toast'
import { webhooksAPI } from '../services/api'
import {
  BoltIcon,
  PlayIcon,
  ClipboardDocumentIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const WebhookSimulator = () => {
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [eventType, setEventType] = useState('message_received')
  const [webhookLogs, setWebhookLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWebhookLogs()
  }, [])

  const fetchWebhookLogs = async () => {
    try {
      setLoading(true)
      const data = await webhooksAPI.getLogs({ limit: 20 })
      const logsList = Array.isArray(data) ? data : (data.logs || [])
      setWebhookLogs(logsList)
    } catch (error) {
      console.error('Failed to fetch webhook logs:', error)
      setWebhookLogs([])
    } finally {
      setLoading(false)
    }
  }

  // Webhook event templates
  const eventTemplates = {
    message_received: {
      event: 'messages',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            messages: [{
              from: '918765432109',
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              timestamp: '1704067200',
              type: 'text',
              text: {
                body: 'Hello, I need help with my order'
              }
            }]
          },
          field: 'messages'
        }]
      }]
    },
    message_status_delivered: {
      event: 'message_status',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            statuses: [{
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              status: 'delivered',
              timestamp: '1704067215',
              recipient_id: '918765432109'
            }]
          },
          field: 'messages'
        }]
      }]
    },
    message_status_read: {
      event: 'message_status',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            statuses: [{
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              status: 'read',
              timestamp: '1704067230',
              recipient_id: '918765432109'
            }]
          },
          field: 'messages'
        }]
      }]
    },
    message_status_failed: {
      event: 'message_status',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            statuses: [{
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              status: 'failed',
              timestamp: '1704067200',
              recipient_id: '918765432109',
              errors: [{
                code: 131026,
                title: 'Message undeliverable',
                message: 'Recipient phone number not on WhatsApp'
              }]
            }]
          },
          field: 'messages'
        }]
      }]
    },
    button_click: {
      event: 'interactive',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            messages: [{
              from: '918765432109',
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              timestamp: '1704067200',
              type: 'interactive',
              interactive: {
                type: 'button_reply',
                button_reply: {
                  id: 'track_order',
                  title: 'Track Order'
                }
              }
            }]
          },
          field: 'messages'
        }]
      }]
    },
    list_reply: {
      event: 'interactive',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '919876543210',
              phone_number_id: '1234567890'
            },
            messages: [{
              from: '918765432109',
              id: 'wamid.HBgNOTE4NzY1NDMyMTA5FQIAERgSQTBDMjlGQ0U3RDY0NjI1MDk0AA==',
              timestamp: '1704067200',
              type: 'interactive',
              interactive: {
                type: 'list_reply',
                list_reply: {
                  id: 'product_1',
                  title: 'Smartphone',
                  description: 'Latest 5G phone'
                }
              }
            }]
          },
          field: 'messages'
        }]
      }]
    }
  }

  const eventOptions = [
    { value: 'message_received', label: 'Message Received (Text)' },
    { value: 'message_status_delivered', label: 'Message Status: Delivered' },
    { value: 'message_status_read', label: 'Message Status: Read' },
    { value: 'message_status_failed', label: 'Message Status: Failed' },
    { value: 'button_click', label: 'Interactive: Button Click' },
    { value: 'list_reply', label: 'Interactive: List Reply' }
  ]

  const handleSimulateWebhook = async () => {
    const template = eventTemplates[eventType]
    const timestamp = new Date().toISOString()

    const log = {
      id: Date.now().toString(),
      timestamp,
      eventType,
      payload: template,
      status: 'success'
    }

    setWebhookLogs([log, ...webhookLogs])
    setToast({ show: true, type: 'success', message: 'Webhook event simulated successfully!' })
    
    await fetchWebhookLogs()
  }

  const copyPayload = (payload) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
    setToast({ show: true, type: 'success', message: 'Payload copied to clipboard!' })
  }

  const clearLogs = () => {
    setWebhookLogs([])
    setToast({ show: true, type: 'info', message: 'Logs cleared' })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl shadow-lg">
            <BoltIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-wati-text tracking-tight">Webhook Simulator</h1>
            <p className="text-wati-text-light">Test and debug WhatsApp webhook events</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simulator */}
        <div className="lg:col-span-2 space-y-6">
          {/* Configuration */}
          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Webhook Configuration</h3>

            <div className="space-y-4 mb-6">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Your Webhook URL</h4>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-white px-3 py-2 rounded-lg text-sm text-blue-800 font-mono">
                    https://api.yourcompany.com/webhooks/whatsapp
                  </code>
                  <button className="p-2 hover:bg-blue-100 rounded-lg transition-colors">
                    <ClipboardDocumentIcon className="h-5 w-5 text-blue-700" />
                  </button>
                </div>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <h4 className="text-sm font-semibold text-green-900">Webhook Verified</h4>
                </div>
                <p className="text-sm text-green-800">
                  Your webhook is configured and ready to receive events
                </p>
              </div>
            </div>

            <h3 className="text-lg font-bold text-wati-text mb-4">Simulate Event</h3>

            <div className="space-y-4">
              <Select
                label="Event Type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                options={eventOptions}
              />

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-semibold text-wati-text mb-2">Payload Preview</h4>
                <pre className="text-xs bg-white p-3 rounded border border-wati-border/50 overflow-x-auto scrollbar-custom max-h-64">
                  {JSON.stringify(eventTemplates[eventType], null, 2)}
                </pre>
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={clearLogs}
                  disabled={webhookLogs.length === 0}
                >
                  Clear Logs
                </Button>
                <Button
                  variant="primary"
                  icon={<PlayIcon className="h-5 w-5" />}
                  onClick={handleSimulateWebhook}
                >
                  Simulate Webhook
                </Button>
              </div>
            </div>
          </Card>

          {/* Logs */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-wati-text">Webhook Logs</h3>
              <span className="text-sm text-wati-text-light">
                {webhookLogs.length} event{webhookLogs.length !== 1 ? 's' : ''}
              </span>
            </div>

            {webhookLogs.length === 0 ? (
              <div className="text-center py-12">
                <BoltIcon className="h-12 w-12 text-wati-text-light mx-auto mb-3 opacity-50" />
                <p className="text-wati-text-light">No webhook events simulated yet</p>
                <p className="text-sm text-wati-text-light mt-1">Select an event type and click "Simulate Webhook"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {webhookLogs.map((log) => (
                  <div key={log.id} className="border border-wati-border/50 rounded-xl overflow-hidden">
                    {/* Header */}
                    <div className="p-4 bg-gradient-to-r from-indigo-50 to-transparent border-b border-wati-border/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={clsx(
                            "h-2 w-2 rounded-full",
                            log.status === 'success' ? "bg-green-500" : "bg-red-500"
                          )} />
                          <span className="font-semibold text-sm text-wati-text">
                            {eventOptions.find(opt => opt.value === log.eventType)?.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-wati-text-light">{log.timestamp}</span>
                          <button
                            onClick={() => copyPayload(log.payload)}
                            className="p-1.5 hover:bg-indigo-100 rounded transition-colors"
                            title="Copy payload"
                          >
                            <ClipboardDocumentIcon className="h-4 w-4 text-indigo-600" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Payload */}
                    <div className="p-4">
                      <details className="group">
                        <summary className="cursor-pointer text-sm font-semibold text-wati-text hover:text-wati-green transition-colors list-none flex items-center justify-between">
                          <span>View Payload</span>
                          <svg className="h-5 w-5 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </summary>
                        <pre className="mt-3 text-xs bg-gray-50 p-3 rounded border border-wati-border/50 overflow-x-auto scrollbar-custom max-h-64">
                          {JSON.stringify(log.payload, null, 2)}
                        </pre>
                      </details>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Event Types Info */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Event Types</h3>

            <div className="space-y-3">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-sm text-blue-900 mb-1">Incoming Messages</h4>
                <p className="text-xs text-blue-800">Text, images, videos, documents from customers</p>
              </div>

              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <h4 className="font-semibold text-sm text-purple-900 mb-1">Message Status</h4>
                <p className="text-xs text-purple-800">Sent, delivered, read, failed updates</p>
              </div>

              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-semibold text-sm text-green-900 mb-1">Interactive Replies</h4>
                <p className="text-xs text-green-800">Button clicks, list selections</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Testing Guide</h3>

            <div className="space-y-3 text-sm">
              <div>
                <h4 className="font-semibold text-wati-text mb-1">1. Select Event Type</h4>
                <p className="text-wati-text-light text-xs">Choose the webhook event you want to simulate</p>
              </div>

              <div>
                <h4 className="font-semibold text-wati-text mb-1">2. Review Payload</h4>
                <p className="text-wati-text-light text-xs">Check the JSON structure before sending</p>
              </div>

              <div>
                <h4 className="font-semibold text-wati-text mb-1">3. Simulate</h4>
                <p className="text-wati-text-light text-xs">Click the button to send the webhook event</p>
              </div>

              <div>
                <h4 className="font-semibold text-wati-text mb-1">4. Check Logs</h4>
                <p className="text-wati-text-light text-xs">View the event history and responses</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Quick Stats</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-wati-text">Total Events</span>
                <span className="text-lg font-bold text-wati-text">{webhookLogs.length}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-800">Success</span>
                <span className="text-lg font-bold text-green-900">
                  {webhookLogs.filter(log => log.status === 'success').length}
                </span>
              </div>
            </div>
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

export default WebhookSimulator
