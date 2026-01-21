import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from './Button'
import { XMarkIcon, CheckCircleIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { settingsAPI, templatesAPI, contactsAPI } from '../services/api'

const OnboardingWizard = ({ onComplete }) => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    templateName: '',
    templateMessage: '',
    contactName: '',
    contactPhone: ''
  })

  const steps = [
    { number: 1, title: 'Company Info', description: 'Tell us about your business' },
    { number: 2, title: 'First Template', description: 'Create your first message template' },
    { number: 3, title: 'Add Contact', description: 'Add your first contact' },
    { number: 4, title: 'All Set!', description: 'You\'re ready to go' }
  ]

  const industries = [
    'E-commerce', 'Education', 'Healthcare', 'Real Estate', 
    'Hospitality', 'Finance', 'Retail', 'Technology', 'Other'
  ]

  const templateSuggestions = {
    'E-commerce': 'Hi {{name}}! 🛍️ Your order #{{order_id}} has been confirmed. Track it here: {{link}}',
    'Education': 'Hello {{name}}! 📚 Your class schedule for {{course}} is ready. Check your portal for details.',
    'Healthcare': 'Hi {{name}}, this is a reminder for your appointment on {{date}} at {{time}}. Reply to confirm.',
    'Real Estate': 'Hello {{name}}! 🏡 New property alert: {{property}} is now available. Interested? Let\'s talk!',
    'Hospitality': 'Hi {{name}}! ✨ Your booking at {{hotel}} is confirmed for {{date}}. We can\'t wait to host you!',
    'Finance': 'Hello {{name}}, your account statement for {{month}} is ready. Download it from your dashboard.',
    'Retail': 'Hi {{name}}! 🎉 Special offer just for you: {{discount}}% off on {{product}}. Valid till {{date}}.',
    'Technology': 'Hello {{name}}, your support ticket #{{ticket_id}} has been updated. Status: {{status}}',
    'Other': 'Hi {{name}}! Thanks for choosing us. We\'re here to help with {{service}}.'
  }

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.companyName || !formData.industry) {
        alert('Please fill in all fields')
        return
      }
      setLoading(true)
      try {
        await settingsAPI.updateGeneral({ companyName: formData.companyName })
        setStep(2)
      } catch (error) {
        alert('Failed to save company info')
      } finally {
        setLoading(false)
      }
    } else if (step === 2) {
      if (!formData.templateName || !formData.templateMessage) {
        alert('Please fill in all fields')
        return
      }
      setLoading(true)
      try {
        await templatesAPI.create({
          name: formData.templateName,
          category: 'UTILITY',
          language: 'en',
          status: 'DRAFT',
          headerType: 'NONE',
          bodyText: formData.templateMessage,
          buttons: [],
          variables: []
        })
        setStep(3)
      } catch (error) {
        alert('Failed to create template')
      } finally {
        setLoading(false)
      }
    } else if (step === 3) {
      if (!formData.contactName || !formData.contactPhone) {
        alert('Please fill in all fields')
        return
      }
      setLoading(true)
      try {
        await contactsAPI.create({
          name: formData.contactName,
          phone: formData.contactPhone,
          tags: ['onboarding'],
          customFields: {}
        })
        setStep(4)
      } catch (error) {
        alert('Failed to add contact')
      } finally {
        setLoading(false)
      }
    } else if (step === 4) {
      onComplete()
    }
  }

  const handleSkip = () => {
    if (step < 4) {
      setStep(step + 1)
    } else {
      onComplete()
    }
  }

  const handleIndustryChange = (industry) => {
    setFormData({
      ...formData,
      industry,
      templateMessage: templateSuggestions[industry] || ''
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-wati-green to-wati-green-dark p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <SparklesIcon className="h-8 w-8" />
              <h2 className="text-2xl font-bold">Welcome to WATI! 🎉</h2>
            </div>
            <button
              onClick={onComplete}
              className="text-white/80 hover:text-white transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <p className="text-white/90">Let's get you set up in just a few steps</p>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => (
              <div key={s.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                    step > s.number ? 'bg-green-500 text-white' :
                    step === s.number ? 'bg-wati-green text-white' :
                    'bg-gray-200 text-gray-500'
                  }`}>
                    {step > s.number ? <CheckCircleIcon className="h-6 w-6" /> : s.number}
                  </div>
                  <p className={`text-xs mt-2 font-medium ${step >= s.number ? 'text-gray-900' : 'text-gray-400'}`}>
                    {s.title}
                  </p>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`h-1 flex-1 mx-2 rounded transition-all ${
                    step > s.number ? 'bg-green-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Tell us about your business</h3>
                <p className="text-gray-600">This helps us personalize your experience</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g., Acme Corporation"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {industries.map((industry) => (
                    <button
                      key={industry}
                      onClick={() => handleIndustryChange(industry)}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        formData.industry === industry
                          ? 'border-wati-green bg-green-50 text-wati-green font-medium'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Create your first template</h3>
                <p className="text-gray-600">We've suggested a template based on your industry</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={formData.templateName}
                  onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
                  placeholder="e.g., Order Confirmation"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  value={formData.templateMessage}
                  onChange={(e) => setFormData({ ...formData, templateMessage: e.target.value })}
                  placeholder="Type your message here..."
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-2">
                  💡 Tip: Use {'{{'} {'}'} for variables like {'{{name}}'} or {'{{order_id}}'}
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Add your first contact</h3>
                <p className="text-gray-600">Start building your contact list</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Name *
                </label>
                <input
                  type="text"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  placeholder="e.g., John Doe"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="e.g., +1234567890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-2">
                  💡 Tip: Include country code (e.g., +1 for US)
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircleIcon className="h-12 w-12 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">You're all set! 🎉</h3>
              <p className="text-gray-600 mb-6">
                Your account is ready. You can now create campaigns and send messages!
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-900 font-medium mb-2">Quick Tips:</p>
                <ul className="text-sm text-blue-800 space-y-1 text-left">
                  <li>• Import more contacts from Excel/CSV</li>
                  <li>• Create more templates for different scenarios</li>
                  <li>• Use the campaign wizard to send your first message</li>
                  <li>• Check the dashboard for analytics and insights</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between rounded-b-2xl">
          <button
            onClick={handleSkip}
            className="text-gray-600 hover:text-gray-900 font-medium"
          >
            {step === 4 ? 'Close' : 'Skip'}
          </button>
          <Button
            variant="primary"
            onClick={handleNext}
            loading={loading}
            disabled={loading}
          >
            {step === 4 ? 'Get Started' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default OnboardingWizard
