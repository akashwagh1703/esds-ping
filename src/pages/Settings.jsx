import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Toast from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { settingsAPI } from '../services/api'
import { 
  Cog6ToothIcon, 
  ChatBubbleLeftRightIcon, 
  BellIcon, 
  BuildingOfficeIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('whatsapp')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  
  const [whatsappSettings, setWhatsappSettings] = useState({
    apiToken: '',
    phoneNumberId: '',
    businessAccountId: '',
    apiUrl: 'https://graph.facebook.com/v22.0',
    testNumber: ''
  })

  const [webhookSettings, setWebhookSettings] = useState({
    webhookUrl: '',
    verifyToken: ''
  })

  const [systemSettings, setSystemSettings] = useState({
    companyName: 'ESDS Ping',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    language: 'en'
  })

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    campaignComplete: true,
    templateApproved: true,
    messageFailed: true,
    approvalRequired: true
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const response = await settingsAPI.getWhatsApp()
      if (response.data) {
        setWhatsappSettings(prev => ({ ...prev, ...response.data }))
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveWhatsApp = async () => {
    setSaving(true)
    try {
      await settingsAPI.updateWhatsApp(whatsappSettings)
      setToast({ show: true, type: 'success', message: 'WhatsApp settings saved successfully' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
  }

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      // Test by fetching templates
      const response = await fetch(`${whatsappSettings.apiUrl}/${whatsappSettings.businessAccountId}/message_templates`, {
        headers: {
          'Authorization': `Bearer ${whatsappSettings.apiToken}`
        }
      })
      
      if (response.ok) {
        setTestResult({ success: true, message: 'Connection successful!' })
        setToast({ show: true, type: 'success', message: 'WhatsApp API connection successful' })
      } else {
        setTestResult({ success: false, message: 'Connection failed. Check your credentials.' })
        setToast({ show: true, type: 'error', message: 'Connection failed' })
      }
    } catch (error) {
      setTestResult({ success: false, message: error.message })
      setToast({ show: true, type: 'error', message: 'Connection test failed' })
    } finally {
      setTesting(false)
    }
  }

  const tabs = [
    { id: 'whatsapp', name: 'WhatsApp', icon: ChatBubbleLeftRightIcon },
    { id: 'webhook', name: 'Webhooks', icon: Cog6ToothIcon },
    { id: 'system', name: 'System', icon: BuildingOfficeIcon },
    { id: 'notifications', name: 'Notifications', icon: BellIcon }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your application settings and configurations</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                {tab.name}
              </button>
            )
          })}
        </nav>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading settings..." />
      ) : (
        <>
          {activeTab === 'whatsapp' && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">WhatsApp API Configuration</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Token
                  </label>
                  <input
                    type="password"
                    value={whatsappSettings.apiToken}
                    onChange={(e) => setWhatsappSettings({ ...whatsappSettings, apiToken: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="EAAxxxxxxxxxxxxxxx"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Get your token from Meta Business Suite → WhatsApp → API Setup
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Phone Number ID"
                    value={whatsappSettings.phoneNumberId}
                    onChange={(e) => setWhatsappSettings({ ...whatsappSettings, phoneNumberId: e.target.value })}
                    placeholder="123456789012345"
                  />
                  <Input
                    label="Business Account ID"
                    value={whatsappSettings.businessAccountId}
                    onChange={(e) => setWhatsappSettings({ ...whatsappSettings, businessAccountId: e.target.value })}
                    placeholder="123456789012345"
                  />
                </div>

                <Input
                  label="API URL"
                  value={whatsappSettings.apiUrl}
                  onChange={(e) => setWhatsappSettings({ ...whatsappSettings, apiUrl: e.target.value })}
                  placeholder="https://graph.facebook.com/v22.0"
                />

                <Input
                  label="Test Phone Number"
                  value={whatsappSettings.testNumber}
                  onChange={(e) => setWhatsappSettings({ ...whatsappSettings, testNumber: e.target.value })}
                  placeholder="+919876543210"
                  helperText="Phone number to use for testing messages"
                />

                {testResult && (
                  <div className={`p-4 rounded-lg flex items-center gap-3 ${
                    testResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                  }`}>
                    {testResult.success ? (
                      <CheckCircleIcon className="h-5 w-5" />
                    ) : (
                      <XCircleIcon className="h-5 w-5" />
                    )}
                    <span className="text-sm font-medium">{testResult.message}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={handleTestConnection}
                    disabled={testing || !whatsappSettings.apiToken}
                  >
                    {testing ? 'Testing...' : 'Test Connection'}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleSaveWhatsApp}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Settings'}
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'webhook' && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Webhook Configuration</h3>
              <div className="space-y-4">
                <div>
                  <Input
                    label="Webhook URL"
                    value={webhookSettings.webhookUrl}
                    onChange={(e) => setWebhookSettings({ ...webhookSettings, webhookUrl: e.target.value })}
                    placeholder="https://your-domain.com/api/webhooks"
                    helperText="URL where WhatsApp will send webhook events"
                  />
                </div>

                <div>
                  <Input
                    label="Verify Token"
                    value={webhookSettings.verifyToken}
                    onChange={(e) => setWebhookSettings({ ...webhookSettings, verifyToken: e.target.value })}
                    placeholder="your_verify_token"
                    helperText="Token used to verify webhook requests from WhatsApp"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-2">Setup Instructions:</h4>
                  <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                    <li>Go to Meta Business Suite → WhatsApp → Configuration</li>
                    <li>Add your webhook URL and verify token</li>
                    <li>Subscribe to message_status and template_status events</li>
                    <li>Click "Verify and Save"</li>
                  </ol>
                </div>

                <Button variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Webhook Settings'}
                </Button>
              </div>
            </Card>
          )}

          {activeTab === 'system' && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Settings</h3>
              <div className="space-y-4">
                <Input
                  label="Company Name"
                  value={systemSettings.companyName}
                  onChange={(e) => setSystemSettings({ ...systemSettings, companyName: e.target.value })}
                  placeholder="Your Company Name"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Timezone
                    </label>
                    <select
                      value={systemSettings.timezone}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                      <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date Format
                    </label>
                    <select
                      value={systemSettings.dateFormat}
                      onChange={(e) => setSystemSettings({ ...systemSettings, dateFormat: e.target.value })}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Language
                  </label>
                  <select
                    value={systemSettings.language}
                    onChange={(e) => setSystemSettings({ ...systemSettings, language: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>

                <Button variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save System Settings'}
                </Button>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive notifications via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.emailNotifications}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNotifications: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Campaign Completed</p>
                    <p className="text-xs text-gray-500">Notify when campaigns finish</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.campaignComplete}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, campaignComplete: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Template Approved</p>
                    <p className="text-xs text-gray-500">Notify when templates are approved</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.templateApproved}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, templateApproved: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Message Failed</p>
                    <p className="text-xs text-gray-500">Notify when messages fail to send</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.messageFailed}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, messageFailed: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Approval Required</p>
                    <p className="text-xs text-gray-500">Notify when approval is needed</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.approvalRequired}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, approvalRequired: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <Button variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Notification Settings'}
                </Button>
              </div>
            </Card>
          )}
        </>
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

export default Settings
