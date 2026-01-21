import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

const InteractiveTemplates = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [templateType, setTemplateType] = useState('button') // 'button' or 'list'

  const [formData, setFormData] = useState({
    name: '',
    category: 'MARKETING',
    header: '',
    body: '',
    footer: '',
    buttons: [{ type: 'QUICK_REPLY', text: '' }],
    listSections: [{ title: '', rows: [{ title: '', description: '' }] }]
  })

  // Mock interactive templates
  const [templates] = useState([
    {
      id: '1',
      name: 'order_confirmation',
      displayName: 'Order Confirmation',
      type: 'button',
      category: 'UTILITY',
      header: 'Order Confirmed! 🎉',
      body: 'Thank you for your order #{{1}}. Your items will be delivered by {{2}}.',
      footer: 'Reply for assistance',
      buttons: [
        { type: 'QUICK_REPLY', text: 'Track Order' },
        { type: 'QUICK_REPLY', text: 'Cancel Order' },
        { type: 'URL', text: 'View Invoice', url: 'https://example.com/invoice' }
      ],
      status: 'APPROVED',
      createdAt: '2024-12-20'
    },
    {
      id: '2',
      name: 'product_catalog',
      displayName: 'Product Catalog',
      type: 'list',
      category: 'MARKETING',
      header: 'Our Product Range',
      body: 'Browse our latest products and choose what you like!',
      footer: 'Limited time offers',
      listButton: 'View Products',
      listSections: [
        {
          title: 'Electronics',
          rows: [
            { id: '1', title: 'Smartphone', description: 'Latest 5G phone' },
            { id: '2', title: 'Laptop', description: 'High performance' }
          ]
        },
        {
          title: 'Fashion',
          rows: [
            { id: '3', title: 'T-Shirt', description: 'Cotton blend' },
            { id: '4', title: 'Jeans', description: 'Slim fit' }
          ]
        }
      ],
      status: 'APPROVED',
      createdAt: '2024-12-18'
    },
    {
      id: '3',
      name: 'customer_support',
      displayName: 'Customer Support Menu',
      type: 'button',
      category: 'UTILITY',
      header: 'How can we help you?',
      body: 'Select an option below to get quick assistance:',
      footer: 'Available 24/7',
      buttons: [
        { type: 'QUICK_REPLY', text: 'Track Order' },
        { type: 'QUICK_REPLY', text: 'Return Item' },
        { type: 'PHONE_NUMBER', text: 'Call Support', phoneNumber: '+919876543210' }
      ],
      status: 'APPROVED',
      createdAt: '2024-12-15'
    }
  ])

  const handleAddButton = () => {
    if (formData.buttons.length < 3) {
      setFormData({
        ...formData,
        buttons: [...formData.buttons, { type: 'QUICK_REPLY', text: '' }]
      })
    }
  }

  const handleRemoveButton = (index) => {
    setFormData({
      ...formData,
      buttons: formData.buttons.filter((_, i) => i !== index)
    })
  }

  const handleButtonChange = (index, field, value) => {
    const newButtons = [...formData.buttons]
    newButtons[index][field] = value
    setFormData({ ...formData, buttons: newButtons })
  }

  const handleAddListSection = () => {
    setFormData({
      ...formData,
      listSections: [...formData.listSections, { title: '', rows: [{ title: '', description: '' }] }]
    })
  }

  const handleAddListRow = (sectionIndex) => {
    const newSections = [...formData.listSections]
    newSections[sectionIndex].rows.push({ title: '', description: '' })
    setFormData({ ...formData, listSections: newSections })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setToast({ show: true, type: 'success', message: 'Interactive template submitted for approval!' })
    setIsModalOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl shadow-lg">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-wati-text tracking-tight">Interactive Templates</h1>
              <p className="text-wati-text-light">Create templates with buttons and lists</p>
            </div>
          </div>
        </div>
        <Button
          variant="primary"
          icon={<PlusIcon className="h-5 w-5" />}
          onClick={() => setIsModalOpen(true)}
        >
          Create Interactive Template
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-wati-text">{templates.length}</p>
            <p className="text-sm text-wati-text-light mt-1">Total Templates</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{templates.filter(t => t.type === 'button').length}</p>
            <p className="text-sm text-wati-text-light mt-1">Button Templates</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">{templates.filter(t => t.type === 'list').length}</p>
            <p className="text-sm text-wati-text-light mt-1">List Templates</p>
          </div>
        </Card>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            {/* Header */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-wati-text">{template.displayName}</h3>
                <span className={clsx(
                  "px-2 py-1 rounded-full text-xs font-semibold",
                  template.type === 'button'
                    ? "bg-blue-100 text-blue-700"
                    : "bg-purple-100 text-purple-700"
                )}>
                  {template.type === 'button' ? '🔘 Buttons' : '📋 List'}
                </span>
              </div>
              <p className="text-sm text-wati-text-light">Category: {template.category}</p>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-wati-border/30">
              {/* Header Text */}
              {template.header && (
                <div className="font-bold text-wati-text mb-2">{template.header}</div>
              )}

              {/* Body */}
              <div className="text-sm text-wati-text-light mb-3">{template.body}</div>

              {/* Buttons Template */}
              {template.type === 'button' && (
                <div className="space-y-2">
                  {template.buttons.map((button, index) => (
                    <div
                      key={index}
                      className={clsx(
                        "w-full text-center py-2 px-4 rounded-lg border text-sm font-medium transition-colors",
                        button.type === 'URL'
                          ? "bg-blue-50 border-blue-300 text-blue-700"
                          : button.type === 'PHONE_NUMBER'
                          ? "bg-green-50 border-green-300 text-green-700"
                          : "bg-white border-wati-border text-wati-text hover:bg-wati-green/5"
                      )}
                    >
                      {button.type === 'URL' && '🔗 '}
                      {button.type === 'PHONE_NUMBER' && '📞 '}
                      {button.text}
                    </div>
                  ))}
                </div>
              )}

              {/* List Template */}
              {template.type === 'list' && (
                <div>
                  <button className="w-full bg-white border border-wati-border text-wati-text py-2 px-4 rounded-lg text-sm font-medium hover:bg-wati-green/5 transition-colors">
                    📋 {template.listButton || 'View Options'}
                  </button>
                  <div className="mt-3 space-y-2">
                    {template.listSections.map((section, idx) => (
                      <div key={idx} className="border-l-2 border-purple-500 pl-3">
                        <div className="text-xs font-semibold text-purple-700 mb-1">{section.title}</div>
                        <div className="text-xs text-wati-text-light">{section.rows.length} items</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              {template.footer && (
                <div className="text-xs text-wati-text-light mt-3 border-t border-wati-border/30 pt-2">
                  {template.footer}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <span className={clsx(
                "px-3 py-1 rounded-full text-xs font-semibold",
                template.status === 'APPROVED'
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              )}>
                {template.status}
              </span>
              <span className="text-xs text-wati-text-light">{template.createdAt}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Interactive Template"
        size="2xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Submit for Approval
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Template Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="order_confirmation"
              required
            />
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={[
                { value: 'MARKETING', label: 'Marketing' },
                { value: 'UTILITY', label: 'Utility' }
              ]}
              required
            />
          </div>

          {/* Template Type */}
          <div>
            <label className="block text-sm font-semibold text-wati-text mb-2">
              Template Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTemplateType('button')}
                className={clsx(
                  "p-4 rounded-xl border-2 transition-all duration-200",
                  templateType === 'button'
                    ? "border-blue-500 bg-blue-50"
                    : "border-wati-border/50 hover:border-blue-300"
                )}
              >
                <div className="text-3xl mb-2">🔘</div>
                <div className="font-semibold text-wati-text">Button Template</div>
                <div className="text-xs text-wati-text-light mt-1">Add up to 3 buttons</div>
              </button>
              <button
                type="button"
                onClick={() => setTemplateType('list')}
                className={clsx(
                  "p-4 rounded-xl border-2 transition-all duration-200",
                  templateType === 'list'
                    ? "border-purple-500 bg-purple-50"
                    : "border-wati-border/50 hover:border-purple-300"
                )}
              >
                <div className="text-3xl mb-2">📋</div>
                <div className="font-semibold text-wati-text">List Template</div>
                <div className="text-xs text-wati-text-light mt-1">Add multiple options</div>
              </button>
            </div>
          </div>

          {/* Content */}
          <Input
            label="Header Text (Optional)"
            value={formData.header}
            onChange={(e) => setFormData({ ...formData, header: e.target.value })}
            placeholder="Order Confirmed!"
          />

          <div>
            <label className="block text-sm font-semibold text-wati-text mb-2">
              Body Text <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              rows={4}
              required
              placeholder="Thank you for your order. Use {{1}}, {{2}} for variables."
              className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-wati-green focus:border-wati-green px-3 py-2 text-sm"
            />
          </div>

          <Input
            label="Footer Text (Optional)"
            value={formData.footer}
            onChange={(e) => setFormData({ ...formData, footer: e.target.value })}
            placeholder="Reply for assistance"
          />

          {/* Button Configuration */}
          {templateType === 'button' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-wati-text">
                  Buttons (Max 3)
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleAddButton}
                  disabled={formData.buttons.length >= 3}
                >
                  <PlusIcon className="h-4 w-4" />
                  Add Button
                </Button>
              </div>

              <div className="space-y-3">
                {formData.buttons.map((button, index) => (
                  <div key={index} className="p-4 border border-wati-border/50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-3">
                        <Select
                          label="Button Type"
                          value={button.type}
                          onChange={(e) => handleButtonChange(index, 'type', e.target.value)}
                          options={[
                            { value: 'QUICK_REPLY', label: 'Quick Reply' },
                            { value: 'URL', label: 'URL' },
                            { value: 'PHONE_NUMBER', label: 'Phone Number' }
                          ]}
                        />
                        <Input
                          label="Button Text"
                          value={button.text}
                          onChange={(e) => handleButtonChange(index, 'text', e.target.value)}
                          placeholder="Track Order"
                        />
                        {button.type === 'URL' && (
                          <Input
                            label="URL"
                            value={button.url || ''}
                            onChange={(e) => handleButtonChange(index, 'url', e.target.value)}
                            placeholder="https://example.com"
                          />
                        )}
                        {button.type === 'PHONE_NUMBER' && (
                          <Input
                            label="Phone Number"
                            value={button.phoneNumber || ''}
                            onChange={(e) => handleButtonChange(index, 'phoneNumber', e.target.value)}
                            placeholder="+919876543210"
                          />
                        )}
                      </div>
                      {formData.buttons.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveButton(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* List Configuration */}
          {templateType === 'list' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-wati-text">
                  List Sections
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleAddListSection}
                >
                  <PlusIcon className="h-4 w-4" />
                  Add Section
                </Button>
              </div>
              <p className="text-xs text-wati-text-light mb-3">
                Create sections with multiple options for users to choose from
              </p>
            </div>
          )}
        </form>
      </Modal>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default InteractiveTemplates
