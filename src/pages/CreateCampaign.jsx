import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import Stepper from '../components/Stepper'
import Toast from '../components/Toast'
import PreviewModal from '../components/PreviewModal'
import useAutoSave from '../hooks/useAutoSave'
import { templatesAPI, contactsAPI, campaignsAPI, contactGroupsAPI } from '../services/api'
import { ArrowLeftIcon, ArrowRightIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import * as XLSX from 'xlsx'

const CreateCampaign = () => {
  const navigate = useNavigate()
  const { user, hasPermission } = useAuth()
  const [currentStep, setCurrentStep] = useState(1)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [approvedTemplates, setApprovedTemplates] = useState([])
  const [optedInContacts, setOptedInContacts] = useState([])
  const [contactGroups, setContactGroups] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  const [campaignData, setCampaignData] = useState({
    name: '',
    description: '',
    templateId: '',
    audienceType: 'all',
    selectedContacts: [],
    uploadedContacts: [],
    selectedGroupId: null,
    scheduledAt: '',
    sendNow: false
  })

  const { loadData, clearData } = useAutoSave('campaign-draft', campaignData)

  useEffect(() => {
    fetchTemplates()
    fetchContacts()
    fetchContactGroups()
    const saved = loadData()
    if (saved) {
      setCampaignData(saved)
      setToast({ show: true, type: 'info', message: '💾 Draft restored' })
    }
  }, [])

  const fetchTemplates = async () => {
    try {
      const response = await templatesAPI.getAll({ status: 'APPROVED' })
      const data = Array.isArray(response.data) ? response.data : []
      setApprovedTemplates(data)
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    }
  }

  const fetchContacts = async () => {
    try {
      const response = await contactsAPI.getAll()
      const data = Array.isArray(response.data) ? response.data : []
      setOptedInContacts(data)
    } catch (error) {
      console.error('Failed to fetch contacts:', error)
    }
  }

  const fetchContactGroups = async () => {
    try {
      const response = await contactGroupsAPI.getAll()
      console.log('Contact Groups Response:', response)
      const data = Array.isArray(response.data) ? response.data : []
      console.log('Contact Groups Data:', data)
      setContactGroups(data)
    } catch (error) {
      console.error('Failed to fetch contact groups:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load contact groups' })
    }
  }

  const steps = [
    { id: 1, name: 'Basic Info' },
    { id: 2, name: 'Template' },
    { id: 3, name: 'Audience' },
    { id: 4, name: 'Preview' },
    { id: 5, name: 'Schedule' }
  ]

  const handleNext = () => {
    if (currentStep === 1 && !campaignData.name) {
      setToast({ show: true, type: 'error', message: 'Please enter campaign name' })
      return
    }
    if (currentStep === 2 && !campaignData.templateId) {
      setToast({ show: true, type: 'error', message: 'Please select a template' })
      return
    }
    if (currentStep === 3 && getAudienceCount() === 0) {
      setToast({ show: true, type: 'error', message: 'Please select at least one contact' })
      return
    }

    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target.result, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]
        const data = XLSX.utils.sheet_to_json(sheet)

        const contacts = data.map((row, index) => ({
          id: `upload-${index}`,
          name: row.name || row.Name || 'Unknown',
          phone: String(row.phone || row.Phone || row.mobile || row.Mobile || ''),
          email: row.email || row.Email || ''
        }))

        setCampaignData({ ...campaignData, uploadedContacts: contacts, audienceType: 'upload' })
        setToast({ show: true, type: 'success', message: `${contacts.length} contacts loaded` })
      } catch (error) {
        setToast({ show: true, type: 'error', message: 'Failed to read Excel file' })
      }
    }
    reader.readAsBinaryString(file)
  }

  const getAudienceCount = () => {
    if (campaignData.audienceType === 'all') {
      return optedInContacts.length
    } else if (campaignData.audienceType === 'upload') {
      return campaignData.uploadedContacts.length
    } else if (campaignData.audienceType === 'group') {
      const group = contactGroups.find(g => g.id === campaignData.selectedGroupId)
      return group?.contactCount || 0
    } else {
      return campaignData.selectedContacts.length
    }
  }

  const handleSubmit = async () => {
    try {
      const audienceCount = getAudienceCount()
      const targetContacts = campaignData.audienceType === 'upload' 
        ? campaignData.uploadedContacts.map(c => ({ phone: c.phone, name: c.name }))
        : []

      await campaignsAPI.create({
        name: campaignData.name,
        templateId: campaignData.templateId,
        totalRecipients: audienceCount,
        audienceType: campaignData.audienceType,
        targetContacts,
        groupId: campaignData.audienceType === 'group' ? campaignData.selectedGroupId : null,
        scheduledAt: campaignData.sendNow ? null : campaignData.scheduledAt
      })

      setToast({
        show: true,
        type: 'success',
        message: 'Campaign created successfully!'
      })

      setTimeout(() => {
        navigate('/campaigns')
      }, 2000)
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to create campaign' })
    }
  }

  const selectedTemplate = approvedTemplates.find(t => t.id === campaignData.templateId)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          icon={<ArrowLeftIcon className="h-5 w-5" />}
          onClick={() => navigate('/campaigns')}
        >
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Campaign</h1>
          <p className="text-sm text-gray-500 mt-1">Follow the steps to create your campaign</p>
        </div>
      </div>

      <Card>
        <Stepper steps={steps} currentStep={currentStep} />
      </Card>

      <Card>
        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            <Input
              label="Campaign Name"
              name="name"
              value={campaignData.name}
              onChange={(e) => setCampaignData({ ...campaignData, name: e.target.value })}
              placeholder="Q1 Marketing Campaign"
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={campaignData.description}
                onChange={(e) => setCampaignData({ ...campaignData, description: e.target.value })}
                rows={4}
                placeholder="Describe the purpose of this campaign..."
                className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Select Template</h3>
            {approvedTemplates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">No approved templates available</p>
                <Button
                  variant="primary"
                  className="mt-4"
                  onClick={() => navigate('/templates')}
                >
                  Create Template
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {approvedTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => setCampaignData({ ...campaignData, templateId: template.id })}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      campaignData.templateId === template.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{template.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{template.content}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {template.category}
                          </span>
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {template.variables?.length || 0} variables
                          </span>
                        </div>
                      </div>
                      {campaignData.templateId === template.id && (
                        <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Select Audience</h3>

            <div className="space-y-3">
              <div
                onClick={() => setCampaignData({ ...campaignData, audienceType: 'all' })}
                className={`p-4 border-2 rounded-lg cursor-pointer ${
                  campaignData.audienceType === 'all'
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">All Opted-In Contacts</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Send to all {optedInContacts.length} opted-in contacts
                    </p>
                  </div>
                  {campaignData.audienceType === 'all' && (
                    <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative">
                <input
                  id="file-upload-campaign"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  onClick={() => document.getElementById('file-upload-campaign').click()}
                  className={`p-4 border-2 rounded-lg cursor-pointer ${
                    campaignData.audienceType === 'upload'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Upload from Excel</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {campaignData.uploadedContacts.length > 0
                          ? `${campaignData.uploadedContacts.length} contacts uploaded`
                          : 'Click to upload an Excel file with contacts'}
                      </p>
                    </div>
                    {campaignData.audienceType === 'upload' && (
                      <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`p-4 border-2 rounded-lg cursor-pointer ${
                  campaignData.audienceType === 'group'
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="space-y-3">
                  <div 
                    className="flex items-center justify-between"
                    onClick={() => setCampaignData({ ...campaignData, audienceType: 'group' })}
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">Contact Group</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {contactGroups.length > 0
                          ? `${contactGroups.length} group(s) available`
                          : 'No groups available. Create one first.'}
                      </p>
                    </div>
                    {campaignData.audienceType === 'group' && (
                      <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {campaignData.audienceType === 'group' && contactGroups.length > 0 && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Group
                      </label>
                      <select
                        value={campaignData.selectedGroupId || ''}
                        onChange={(e) => setCampaignData({ ...campaignData, selectedGroupId: parseInt(e.target.value) })}
                        className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 px-3 py-2 text-sm"
                      >
                        <option value="">Choose a group...</option>
                        {contactGroups.map((group) => (
                          <option key={group.id} value={group.id}>
                            {group.name} ({group.contactCount || 0} contacts)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">👀 Preview Campaign</h3>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700">Campaign Name</h4>
                <p className="text-sm text-gray-900 mt-1">{campaignData.name}</p>
              </div>

              {campaignData.description && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700">Description</h4>
                  <p className="text-sm text-gray-900 mt-1">{campaignData.description}</p>
                </div>
              )}

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700">Template</h4>
                <p className="text-sm text-gray-900 mt-1">{selectedTemplate?.name}</p>
                <p className="text-sm text-gray-600 mt-2">{selectedTemplate?.content}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700">Audience</h4>
                <p className="text-sm text-gray-900 mt-1">
                  {getAudienceCount()} recipients
                </p>
              </div>

              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowPreview(true)}
              >
                📱 Preview on Phone
              </Button>

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ Please review all details carefully. Once submitted, the campaign will{' '}
                  {hasPermission('campaign.send')
                    ? 'be scheduled for sending'
                    : 'require approval before sending'}
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Schedule Campaign</h3>

            <div className="space-y-3">
              <div
                onClick={() => setCampaignData({ ...campaignData, sendNow: true })}
                className={`p-4 border-2 rounded-lg cursor-pointer ${
                  campaignData.sendNow
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Send Now</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      {hasPermission('campaign.send')
                        ? 'Campaign will be sent immediately after approval'
                        : 'Submit for approval and send'}
                    </p>
                  </div>
                </div>
              </div>

              <div
                onClick={() => setCampaignData({ ...campaignData, sendNow: false })}
                className={`p-4 border-2 rounded-lg cursor-pointer ${
                  !campaignData.sendNow
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Schedule for Later</h4>
                      <p className="text-sm text-gray-500 mt-1">Choose a specific date and time</p>
                    </div>
                  </div>
                  {!campaignData.sendNow && (
                    <Input
                      type="datetime-local"
                      label="Scheduled Time"
                      value={campaignData.scheduledAt}
                      onChange={(e) => setCampaignData({ ...campaignData, scheduledAt: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="primary"
                fullWidth
                icon={<PaperAirplaneIcon className="h-5 w-5" />}
                onClick={handleSubmit}
              >
                {hasPermission('campaign.send') ? 'Submit Campaign' : 'Submit for Approval'}
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card padding={false}>
        <div className="px-6 py-4 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            Back
          </Button>
          {currentStep < 5 && (
            <Button
              variant="primary"
              icon={<ArrowRightIcon className="h-5 w-5" />}
              onClick={handleNext}
            >
              Next
            </Button>
          )}
        </div>
      </Card>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />

      <PreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        onConfirm={() => {
          setShowPreview(false)
          setCurrentStep(5)
        }}
        data={{
          companyName: user?.name || 'Your Company',
          message: selectedTemplate?.content || '',
          recipients: getAudienceCount(),
          sendTime: campaignData.sendNow ? 'Immediately' : campaignData.scheduledAt
        }}
      />
    </div>
  )
}

export default CreateCampaign
