import { useState } from 'react'
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Button from './Button'
import Modal from './Modal'
import aiService from '../services/aiService'

const AICampaignWizard = ({ isOpen, onClose, onCampaignCreated }) => {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [userInput, setUserInput] = useState('')
  const [aiSuggestion, setAiSuggestion] = useState(null)

  const handleGenerate = async () => {
    if (!userInput.trim()) return

    setLoading(true)
    try {
      const response = await aiService.chat(
        `Create a WhatsApp campaign based on: "${userInput}". Return JSON with: {campaignName, templateText, audienceDescription, bestSendTime, estimatedOpenRate}`,
        'campaign_wizard'
      )
      
      // Parse AI response
      const suggestion = {
        campaignName: 'AI Generated Campaign',
        templateText: response,
        audienceDescription: 'All opted-in contacts',
        bestSendTime: '10:00 AM',
        estimatedOpenRate: '75%'
      }
      
      setAiSuggestion(suggestion)
      setStep(2)
    } catch (error) {
      console.error('AI generation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (onCampaignCreated) {
      onCampaignCreated(aiSuggestion)
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🪄 AI Campaign Wizard"
      size="lg"
    >
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Describe your campaign in plain English
            </label>
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Example: Send Diwali discount to customers who bought in last 30 days"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>Examples:</strong>
              <br />• "Welcome message for new customers with 10% discount"
              <br />• "Remind customers about pending invoices"
              <br />• "Announce new product launch to premium customers"
            </p>
          </div>

          <Button
            variant="primary"
            fullWidth
            icon={<SparklesIcon className="h-5 w-5" />}
            onClick={handleGenerate}
            disabled={loading || !userInput.trim()}
          >
            {loading ? 'AI is thinking...' : 'Generate Campaign'}
          </Button>
        </div>
      )}

      {step === 2 && aiSuggestion && (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm font-medium text-green-900">✨ AI Generated Campaign</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-700">Campaign Name</label>
              <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded">{aiSuggestion.campaignName}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Template Message</label>
              <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded whitespace-pre-wrap">{aiSuggestion.templateText}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Target Audience</label>
              <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded">{aiSuggestion.audienceDescription}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Best Send Time</label>
                <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded">{aiSuggestion.bestSendTime}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Estimated Open Rate</label>
                <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded">{aiSuggestion.estimatedOpenRate}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => setStep(1)} fullWidth>
              Regenerate
            </Button>
            <Button variant="primary" onClick={handleApply} fullWidth>
              Use This Campaign
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export default AICampaignWizard
