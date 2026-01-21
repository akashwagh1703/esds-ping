import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import { campaignsAPI, templatesAPI, contactsAPI } from '../services/api'
import { CheckCircleIcon, SparklesIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

const SimpleCampaignWizard = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    templateId: null,
    audienceSize: 0,
    sendNow: true,
    scheduledAt: ''
  })

  const steps = [
    { number: 1, title: 'Name Your Campaign', icon: '📝' },
    { number: 2, title: 'Choose Template', icon: '💬' },
    { number: 3, title: 'Select Audience', icon: '👥' },
    { number: 4, title: 'Schedule & Send', icon: '🚀' }
  ]

  const handleNext = () => {
    if (step === 1 && !formData.name) {
      setError({ type: 'warning', message: 'Please give your campaign a name so you can find it later!' })
      return
    }
    if (step === 2 && !formData.templateId) {
      setError({ type: 'warning', message: 'Please choose a message template to send to your customers.' })
      return
    }
    if (step === 3 && formData.audienceSize === 0) {
      setError({ type: 'warning', message: 'Please select at least one contact to send messages to.' })
      return
    }
    setError(null)
    setStep(step + 1)
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      await campaignsAPI.create({
        name: formData.name,
        templateId: formData.templateId,
        totalRecipients: formData.audienceSize,
        scheduledAt: formData.sendNow ? null : formData.scheduledAt
      })
      navigate('/campaigns', { state: { success: 'Campaign created successfully! 🎉' } })
    } catch (err) {
      setError({
        type: 'error',
        message: 'Oops! Something went wrong. Please try again or contact support if the problem continues.'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Steps */}
      <Card>
        <div className="flex items-center justify-between">
          {steps.map((s, index) => (
            <div key={s.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={clsx(
                  'w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 transition-all',
                  step >= s.number ? 'bg-wati-green text-white scale-110' : 'bg-gray-200'
                )}>
                  {step > s.number ? '✓' : s.icon}
                </div>
                <span className={clsx(
                  'text-sm font-medium text-center',
                  step >= s.number ? 'text-wati-green' : 'text-gray-400'
                )}>
                  {s.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={clsx(
                  'h-1 flex-1 mx-2 rounded transition-all',
                  step > s.number ? 'bg-wati-green' : 'bg-gray-200'
                )} />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Error Message */}
      {error && (
        <ErrorMessage
          type={error.type}
          message={error.message}
          onClose={() => setError(null)}
        />
      )}

      {/* Step Content */}
      <Card>
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">What should we call this campaign?</h2>
              <p className="text-gray-600">Choose a name that helps you remember what this campaign is about</p>
            </div>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Summer Sale 2024, New Product Launch..."
              className="w-full text-2xl text-center p-6 border-2 border-gray-300 rounded-xl focus:border-wati-green focus:ring-4 focus:ring-wati-green/20 outline-none"
              autoFocus
            />
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800">
                💡 <strong>Tip:</strong> Use descriptive names like "Holiday Sale Dec 2024" instead of "Campaign 1"
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose your message template</h2>
              <p className="text-gray-600">Select a pre-approved template to send to your customers</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((template) => (
                <button
                  key={template}
                  onClick={() => setFormData({ ...formData, templateId: template })}
                  className={clsx(
                    'p-6 border-2 rounded-xl text-left transition-all hover:shadow-lg',
                    formData.templateId === template
                      ? 'border-wati-green bg-wati-green/5'
                      : 'border-gray-200 hover:border-wati-green/50'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-lg">Template {template}</h3>
                    {formData.templateId === template && (
                      <CheckCircleIcon className="h-6 w-6 text-wati-green" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    Hi {{name}}, check out our amazing offer! Get 50% off today.
                  </p>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✓ Approved</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Who should receive this message?</h2>
              <p className="text-gray-600">Select your target audience</p>
            </div>
            <div className="space-y-4">
              <button
                onClick={() => setFormData({ ...formData, audienceSize: 1250 })}
                className={clsx(
                  'w-full p-6 border-2 rounded-xl text-left transition-all hover:shadow-lg',
                  formData.audienceSize === 1250
                    ? 'border-wati-green bg-wati-green/5'
                    : 'border-gray-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-xl mb-2">All Customers</h3>
                    <p className="text-gray-600">Send to all 1,250 opted-in contacts</p>
                  </div>
                  {formData.audienceSize === 1250 && (
                    <CheckCircleIcon className="h-8 w-8 text-wati-green" />
                  )}
                </div>
              </button>
              <button
                onClick={() => setFormData({ ...formData, audienceSize: 450 })}
                className={clsx(
                  'w-full p-6 border-2 rounded-xl text-left transition-all hover:shadow-lg',
                  formData.audienceSize === 450
                    ? 'border-wati-green bg-wati-green/5'
                    : 'border-gray-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-xl mb-2">Premium Customers</h3>
                    <p className="text-gray-600">Send to 450 premium segment contacts</p>
                  </div>
                  {formData.audienceSize === 450 && (
                    <CheckCircleIcon className="h-8 w-8 text-wati-green" />
                  )}
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">When should we send this?</h2>
              <p className="text-gray-600">Choose to send now or schedule for later</p>
            </div>
            <div className="space-y-4">
              <button
                onClick={() => setFormData({ ...formData, sendNow: true })}
                className={clsx(
                  'w-full p-6 border-2 rounded-xl text-left transition-all hover:shadow-lg',
                  formData.sendNow
                    ? 'border-wati-green bg-wati-green/5'
                    : 'border-gray-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-xl mb-2">🚀 Send Now</h3>
                    <p className="text-gray-600">Start sending immediately after approval</p>
                  </div>
                  {formData.sendNow && (
                    <CheckCircleIcon className="h-8 w-8 text-wati-green" />
                  )}
                </div>
              </button>
              <button
                onClick={() => setFormData({ ...formData, sendNow: false })}
                className={clsx(
                  'w-full p-6 border-2 rounded-xl text-left transition-all hover:shadow-lg',
                  !formData.sendNow
                    ? 'border-wati-green bg-wati-green/5'
                    : 'border-gray-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-xl mb-2">📅 Schedule for Later</h3>
                    <p className="text-gray-600">Pick a specific date and time</p>
                  </div>
                  {!formData.sendNow && (
                    <CheckCircleIcon className="h-8 w-8 text-wati-green" />
                  )}
                </div>
              </button>
            </div>
            {!formData.sendNow && (
              <input
                type="datetime-local"
                value={formData.scheduledAt}
                onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-wati-green focus:ring-4 focus:ring-wati-green/20 outline-none"
              />
            )}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-bold text-green-900 mb-3">📋 Campaign Summary</h3>
              <div className="space-y-2 text-sm text-green-800">
                <p>• <strong>Name:</strong> {formData.name}</p>
                <p>• <strong>Recipients:</strong> {formData.audienceSize.toLocaleString()} contacts</p>
                <p>• <strong>Timing:</strong> {formData.sendNow ? 'Send immediately' : `Scheduled for ${formData.scheduledAt}`}</p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Navigation */}
      <Card>
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => step > 1 ? setStep(step - 1) : navigate('/campaigns')}
            disabled={loading}
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </Button>
          {step < 4 ? (
            <Button
              variant="primary"
              onClick={handleNext}
              size="lg"
            >
              Continue →
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={loading}
              size="lg"
              icon={<SparklesIcon className="h-5 w-5" />}
            >
              {loading ? 'Creating...' : 'Create Campaign 🎉'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

export default SimpleCampaignWizard
