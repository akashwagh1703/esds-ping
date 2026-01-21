import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Select from '../components/Select'
import Badge from '../components/Badge'
import Toast from '../components/Toast'
import TemplateGenerator from '../components/TemplateGenerator'
import TemplateLibrary from '../components/TemplateLibrary'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ButtonBuilder from '../components/ButtonBuilder'
import MediaUpload from '../components/MediaUpload'
import TemplatePreview from '../components/TemplatePreview'
import { templatesAPI } from '../services/api'
import { formatDate } from '../utils/helpers'
import { DocumentTextIcon, SparklesIcon, PlusIcon, PaperAirplaneIcon, ArrowPathIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import aiService from '../services/aiService'

const Templates = () => {
  const { hasPermission } = useAuth()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showAIGenerator, setShowAIGenerator] = useState(false)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [checkingCompliance, setCheckingCompliance] = useState(false)
  const [showTemplateLibrary, setShowTemplateLibrary] = useState(false)
  const [submittingTemplate, setSubmittingTemplate] = useState(null)
  const [checkingStatus, setCheckingStatus] = useState(null)
  const [syncingFromWhatsApp, setSyncingFromWhatsApp] = useState(false)

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    setLoading(true)
    try {
      const response = await templatesAPI.getAll()
      const data = Array.isArray(response.data) ? response.data : []
      setTemplates(data)
    } catch (error) {
      console.error('Failed to fetch templates:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load templates' })
    } finally {
      setLoading(false)
    }
  }

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    language: 'en',
    content: '',
    headerType: 'NONE',
    headerText: '',
    footerText: '',
    buttons: []
  })
  const [mediaFile, setMediaFile] = useState(null)
  const [mediaPreview, setMediaPreview] = useState(null)

  const canManageTemplates = hasPermission('template.manage')
  const canUseAI = hasPermission('ai.use')

  const handleOpenModal = () => {
    setFormData({ name: '', category: '', language: 'en', content: '', headerType: 'NONE', headerText: '', footerText: '', buttons: [] })
    setMediaFile(null)
    setMediaPreview(null)
    setIsModalOpen(true)
  }

  const handleSelectFromLibrary = (template) => {
    setFormData({
      name: template.name,
      category: template.category,
      language: template.language,
      content: template.bodyText,
      headerType: 'NONE',
      headerText: '',
      footerText: '',
      buttons: []
    })
    setMediaFile(null)
    setMediaPreview(null)
    setIsModalOpen(true)
  }

  const handleOpenAIGenerator = () => {
    setShowAIGenerator(true)
  }

  const handleApplyAITemplate = (template) => {
    setFormData({ ...formData, content: template })
    setShowAIGenerator(false)
    setIsModalOpen(true)
    setToast({ show: true, type: 'success', message: 'AI template applied! Fill in the details.' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate template name format
    if (!/^[a-z0-9_]+$/.test(formData.name)) {
      setToast({ show: true, type: 'error', message: 'Template name must be lowercase letters, numbers, and underscores only' })
      return
    }

    const variables = extractVariables(formData.content)

    try {
      const submitData = new FormData()
      submitData.append('name', formData.name)
      submitData.append('category', formData.category)
      submitData.append('language', formData.language)
      submitData.append('content', formData.content)
      submitData.append('variables', JSON.stringify(variables))
      submitData.append('headerType', formData.headerType)
      
      if (formData.headerType === 'TEXT' && formData.headerText) {
        submitData.append('headerText', formData.headerText)
      }
      
      if (formData.footerText) {
        submitData.append('footerText', formData.footerText)
      }
      
      if (formData.buttons.length > 0) {
        submitData.append('buttons', JSON.stringify(formData.buttons))
      }
      
      if (mediaFile) {
        submitData.append('media', mediaFile)
      }

      await templatesAPI.create(submitData)
      
      setToast({ show: true, type: 'success', message: 'Template created successfully!' })
      setIsModalOpen(false)
      fetchTemplates()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to create template' })
    }
  }

  const handleSubmitToWhatsApp = async (templateId) => {
    setSubmittingTemplate(templateId)
    try {
      await templatesAPI.syncWithMeta(templateId)
      setToast({ show: true, type: 'success', message: 'Template submitted to WhatsApp for approval!' })
      fetchTemplates()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to submit template' })
    } finally {
      setSubmittingTemplate(null)
    }
  }

  const handleCheckStatus = async (templateId) => {
    setCheckingStatus(templateId)
    try {
      const response = await templatesAPI.checkStatus(templateId)
      setToast({ show: true, type: 'success', message: response.message || 'Status updated!' })
      fetchTemplates()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to check status' })
    } finally {
      setCheckingStatus(null)
    }
  }

  const handleSyncFromWhatsApp = async () => {
    setSyncingFromWhatsApp(true)
    try {
      const response = await templatesAPI.syncFromWhatsApp()
      setToast({ show: true, type: 'success', message: response.message || 'Templates imported!' })
      fetchTemplates()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to sync templates' })
    } finally {
      setSyncingFromWhatsApp(false)
    }
  }

  const extractVariables = (content) => {
    const matches = content.match(/\{\{(\d+)\}\}/g)
    if (!matches) return []
    return matches.map((match, index) => `var${index + 1}`)
  }

  const handleAISuggestion = async () => {
    if (!formData.content.trim()) {
      setToast({ show: true, type: 'warning', message: 'Enter some content first' })
      return
    }

    setCheckingCompliance(true)
    try {
      const result = await aiService.checkCompliance(formData.content, formData.category)
      setToast({
        show: true,
        type: result.isCompliant ? 'success' : 'warning',
        message: `Compliance Score: ${result.score}% - ${result.isCompliant ? 'Looks good!' : 'Review suggestions'}`
      })
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Compliance check failed' })
    } finally {
      setCheckingCompliance(false)
    }
  }

  const categoryOptions = [
    { value: 'MARKETING', label: 'Marketing' },
    { value: 'UTILITY', label: 'Utility' }
  ]

  const headerTypeOptions = [
    { value: 'NONE', label: 'No Header' },
    { value: 'TEXT', label: 'Text Header' },
    { value: 'IMAGE', label: 'Image Header' },
    { value: 'VIDEO', label: 'Video Header' },
    { value: 'DOCUMENT', label: 'Document Header' }
  ]

  const handleMediaSelect = (file) => {
    setMediaFile(file)
    if (file && formData.headerType === 'IMAGE') {
      const reader = new FileReader()
      reader.onloadend = () => setMediaPreview(reader.result)
      reader.readAsDataURL(file)
    } else {
      setMediaPreview(null)
    }
  }

  const getStatusBadgeVariant = (status) => {
    const variants = {
      'DRAFT': 'gray',
      'PENDING': 'yellow',
      'APPROVED': 'green',
      'REJECTED': 'red'
    }
    return variants[status] || 'gray'
  }

  const columns = [
    {
      header: 'Template',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">{row.category}</div>
        </div>
      )
    },
    {
      header: 'Content',
      accessor: 'content',
      render: (value) => (
        <div className="text-sm text-gray-600 max-w-md truncate">{value}</div>
      )
    },
    {
      header: 'Variables',
      accessor: 'variables',
      render: (value) => (
        <span className="text-sm text-gray-500">{value?.length || 0} variable(s)</span>
      )
    },
    {
      header: 'Language',
      accessor: 'language',
      render: (value) => (
        <span className="text-sm text-gray-500 uppercase">{value}</span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value) => <Badge variant={getStatusBadgeVariant(value)}>{value}</Badge>
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      render: (value) => <span className="text-sm text-gray-500">{formatDate(value)}</span>
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (value, row) => (
        <div className="flex gap-2">
          {row.status === 'DRAFT' && (
            <Button
              size="sm"
              variant="primary"
              icon={<PaperAirplaneIcon className="h-4 w-4" />}
              onClick={() => handleSubmitToWhatsApp(value)}
              disabled={submittingTemplate === value}
            >
              {submittingTemplate === value ? 'Submitting...' : 'Submit'}
            </Button>
          )}
          {row.status === 'PENDING' && (
            <Button
              size="sm"
              variant="outline"
              icon={<ArrowPathIcon className="h-4 w-4" />}
              onClick={() => handleCheckStatus(value)}
              disabled={checkingStatus === value}
            >
              {checkingStatus === value ? 'Checking...' : 'Check Status'}
            </Button>
          )}
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-wati-text">Message Templates</h1>
          <p className="text-sm text-wati-text-light mt-1">Create reusable message formats</p>
        </div>
        {canManageTemplates && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              icon={<ArrowDownTrayIcon className="h-5 w-5" />}
              onClick={handleSyncFromWhatsApp}
              disabled={syncingFromWhatsApp}
              title="Import approved templates from WhatsApp"
            >
              {syncingFromWhatsApp ? 'Syncing...' : 'Import from WhatsApp'}
            </Button>
            <Button
              variant="outline"
              icon={<DocumentTextIcon className="h-5 w-5" />}
              onClick={() => setShowTemplateLibrary(true)}
              title="Choose from pre-made templates"
            >
              Browse Library
            </Button>
            {canUseAI && (
              <Button
                variant="outline"
                icon={<SparklesIcon className="h-5 w-5" />}
                onClick={handleOpenAIGenerator}
                title="Let AI create a template for you"
              >
                AI Generate
              </Button>
            )}
            <Button
              variant="primary"
              icon={<PlusIcon className="h-5 w-5" />}
              onClick={handleOpenModal}
              title="Create a new template from scratch"
            >
              Create Template
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-wati-text">{templates.length}</p>
            <p className="text-sm text-wati-text-light mt-1">Total Templates</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-esds-green">
              {templates.filter(t => t.status === 'APPROVED').length}
            </p>
            <p className="text-sm text-wati-text-light mt-1">Approved</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-600">
              {templates.filter(t => t.status === 'PENDING').length}
            </p>
            <p className="text-sm text-wati-text-light mt-1">Pending</p>
          </div>
        </Card>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading your templates..." />
        ) : templates.length === 0 ? (
          <EmptyState
            icon={<DocumentTextIcon className="h-16 w-16 text-gray-400" />}
            title="No templates yet"
            description="Create message templates to reuse them in your campaigns"
            actionLabel="Browse Library"
            onAction={() => setShowTemplateLibrary(true)}
            secondaryActionLabel="Create Template"
            onSecondaryAction={handleOpenModal}
          />
        ) : (
          <Table columns={columns} data={templates} />
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Template"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Create Template
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Template Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="welcome_message"
              helpText="Use lowercase with underscores"
              required
            />

            <Select
              label="Category"
              name="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={categoryOptions}
              required
            />
          </div>

          <Select
            label="Header Type"
            name="headerType"
            value={formData.headerType}
            onChange={(e) => {
              setFormData({ ...formData, headerType: e.target.value })
              setMediaFile(null)
              setMediaPreview(null)
            }}
            options={headerTypeOptions}
          />

          {formData.headerType === 'TEXT' && (
            <Input
              label="Header Text"
              value={formData.headerText}
              onChange={(e) => setFormData({ ...formData, headerText: e.target.value })}
              placeholder="Header text (max 60 chars)"
              maxLength={60}
            />
          )}

          {['IMAGE', 'VIDEO', 'DOCUMENT'].includes(formData.headerType) && (
            <MediaUpload
              headerType={formData.headerType}
              onFileSelect={handleMediaSelect}
              selectedFile={mediaFile}
            />
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Message Content <span className="text-red-500">*</span>
              </label>
              {canUseAI && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  icon={<SparklesIcon className="h-4 w-4" />}
                  onClick={handleAISuggestion}
                  disabled={checkingCompliance}
                >
                  {checkingCompliance ? 'Checking...' : 'Check Compliance'}
                </Button>
              )}
            </div>
            <textarea
              name="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={6}
              required
              placeholder="Enter your message. Use {{1}}, {{2}}, etc. for variables"
              className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use variables like &#123;&#123;1&#125;&#125;, &#123;&#123;2&#125;&#125; for dynamic content
            </p>
          </div>

          <Input
            label="Footer Text (Optional)"
            value={formData.footerText}
            onChange={(e) => setFormData({ ...formData, footerText: e.target.value })}
            placeholder="Footer text (max 60 chars)"
            maxLength={60}
          />

          <ButtonBuilder
            buttons={formData.buttons}
            onChange={(buttons) => setFormData({ ...formData, buttons })}
          />

          <TemplatePreview
            headerType={formData.headerType}
            headerText={formData.headerText}
            bodyText={formData.content}
            footerText={formData.footerText}
            buttons={formData.buttons}
            mediaPreview={mediaPreview}
          />

          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-800">
              💡 Template will be saved as draft. You can submit it to WhatsApp for approval from the templates list.
            </p>
          </div>
        </form>
      </Modal>

      <TemplateLibrary
        isOpen={showTemplateLibrary}
        onSelect={handleSelectFromLibrary}
        onClose={() => setShowTemplateLibrary(false)}
      />

      <TemplateGenerator
        isOpen={showAIGenerator}
        onClose={() => setShowAIGenerator(false)}
        onApply={handleApplyAITemplate}
      />

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default Templates
