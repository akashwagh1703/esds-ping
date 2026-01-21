import { useState } from 'react'
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Button from './Button'
import Input from './Input'
import Select from './Select'
import aiService from '../services/aiService'

const TemplateGenerator = ({ isOpen, onClose, onApply }) => {
  const [loading, setLoading] = useState(false)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('MARKETING')
  const [language, setLanguage] = useState('en')
  const [generatedTemplates, setGeneratedTemplates] = useState([])
  const [complianceResults, setComplianceResults] = useState(null)

  if (!isOpen) return null

  const handleGenerate = async () => {
    if (!description.trim()) return

    setLoading(true)
    try {
      const result = await aiService.generateTemplates(description, category, language)
      setGeneratedTemplates(result.templates || [])
      setComplianceResults(result.compliance)
    } catch (error) {
      console.error('Template generation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApplyTemplate = (template) => {
    if (onApply) {
      onApply(template)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="flex items-center gap-3">
            <SparklesIcon className="h-6 w-6" />
            <h3 className="text-lg font-semibold">AI Template Generator</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Input Section */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe your message
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g., Welcome message for new customers with discount offer"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'MARKETING', label: 'Marketing' },
                  { value: 'UTILITY', label: 'Utility' }
                ]}
              />
              <Select
                label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'hi', label: 'Hindi' },
                  { value: 'es', label: 'Spanish' }
                ]}
              />
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleGenerate}
              disabled={loading || !description.trim()}
              icon={<SparklesIcon className="h-5 w-5" />}
            >
              {loading ? 'Generating...' : 'Generate Templates'}
            </Button>
          </div>

          {/* Compliance Score */}
          {complianceResults && (
            <div className={`p-4 rounded-lg border ${
              complianceResults.score >= 80 ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Compliance Score</span>
                <span className={`text-lg font-bold ${
                  complianceResults.score >= 80 ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {complianceResults.score}%
                </span>
              </div>
              {complianceResults.issues?.length > 0 && (
                <ul className="text-xs text-gray-600 space-y-1">
                  {complianceResults.issues.map((issue, idx) => (
                    <li key={idx}>• {issue}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Generated Templates */}
          {generatedTemplates.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-900">Generated Templates</h4>
              {generatedTemplates.map((template, idx) => (
                <div
                  key={idx}
                  className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors"
                >
                  <p className="text-sm text-gray-700 mb-3 whitespace-pre-wrap">{template}</p>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleApplyTemplate(template)}
                  >
                    Use This Template
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              💡 AI generates templates based on WhatsApp Business Policy. Always review before submission.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TemplateGenerator
