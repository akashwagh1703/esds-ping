import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Badge from '../components/Badge'
import Toast from '../components/Toast'
import SmartExcelMapper from '../components/SmartExcelMapper'
import ContactImporter from '../components/ContactImporter'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import SuccessAnimation from '../components/SuccessAnimation'
import SmartPhoneInput from '../components/SmartPhoneInput'
import UndoToast from '../components/UndoToast'
import { contactsAPI } from '../services/api'
import { formatDate, formatPhoneNumber, validatePhoneNumber, validateEmail } from '../utils/helpers'
import { UserGroupIcon, ArrowUpTrayIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import * as XLSX from 'xlsx'

const Contacts = () => {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [showSmartMapper, setShowSmartMapper] = useState(false)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [uploadedData, setUploadedData] = useState([])
  const [excelHeaders, setExcelHeaders] = useState([])
  const [showImporter, setShowImporter] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [undoData, setUndoData] = useState(null)
  const [showUndo, setShowUndo] = useState(false)
  const [deletingContact, setDeletingContact] = useState(null)

  useEffect(() => {
    fetchContacts()
  }, [])

  const fetchContacts = async () => {
    setLoading(true)
    try {
      const response = await contactsAPI.getAll()
      const data = Array.isArray(response.data) ? response.data : []
      setContacts(data)
    } catch (error) {
      console.error('Failed to fetch contacts:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load contacts' })
    } finally {
      setLoading(false)
    }
  }

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    optInStatus: 'opted-in',
    consentSource: ''
  })

  const handleOpenModal = () => {
    setFormData({ name: '', phone: '', email: '', optInStatus: 'opted-in', consentSource: '' })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validatePhoneNumber(formData.phone)) {
      setToast({ show: true, type: 'error', message: 'Invalid phone number format. Use +91XXXXXXXXXX' })
      return
    }

    if (formData.email && !validateEmail(formData.email)) {
      setToast({ show: true, type: 'error', message: 'Invalid email format' })
      return
    }

    try {
      await contactsAPI.create({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        type: 'other'
      })
      
      setShowSuccess(true)
      setIsModalOpen(false)
      fetchContacts()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to add contact' })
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

        if (data.length > 0) {
          const headers = Object.keys(data[0])
          setExcelHeaders(headers)
          setUploadedData(data)
          setShowSmartMapper(true)
        } else {
          setToast({ show: true, type: 'error', message: 'Excel file is empty' })
        }
      } catch (error) {
        setToast({ show: true, type: 'error', message: 'Failed to read Excel file' })
      }
    }
    reader.readAsBinaryString(file)
  }

  const handleMappingComplete = async (mapping) => {
    try {
      const file = new File([JSON.stringify(uploadedData)], 'contacts.json')
      const response = await contactsAPI.importFromExcel(file)
      
      setToast({
        show: true,
        type: 'success',
        message: `Imported ${response.data.success || 0} contacts successfully!`
      })
      
      setShowSmartMapper(false)
      setUploadedData([])
      setExcelHeaders([])
      fetchContacts()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to import contacts' })
    }
  }

  const handleDeleteContact = async (contactId) => {
    if (!confirm('Delete this contact?')) return

    setDeletingContact(contactId)
    try {
      await contactsAPI.delete(contactId)
      setToast({ show: true, type: 'success', message: 'Contact deleted' })
      fetchContacts()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to delete contact' })
    } finally {
      setDeletingContact(null)
    }
  }

  const columns = [
    {
      header: 'Contact',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">{formatPhoneNumber(row.phone)}</div>
        </div>
      )
    },
    {
      header: 'Email',
      accessor: 'email',
      render: (value) => <span className="text-sm text-gray-500">{value || 'N/A'}</span>
    },
    {
      header: 'Opt-in Status',
      accessor: 'optInStatus',
      render: (value) => <Badge variant={value}>{value}</Badge>
    },
    {
      header: 'Consent Source',
      accessor: 'consentSource',
      render: (value) => <span className="text-sm text-gray-500">{value}</span>
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      render: (value) => <span className="text-sm text-gray-500">{formatDate(value)}</span>
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (value) => (
        <Button
          size="sm"
          variant="ghost"
          icon={<TrashIcon className="h-4 w-4" />}
          onClick={() => handleDeleteContact(value)}
          disabled={deletingContact === value}
          className="text-red-600 hover:text-red-700"
        >
          {deletingContact === value ? 'Deleting...' : 'Delete'}
        </Button>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-wati-text">Your Customers</h1>
          <p className="text-sm text-wati-text-light mt-1">Manage your customer list</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            icon={<ArrowUpTrayIcon className="h-5 w-5" />}
            onClick={() => setShowImporter(true)}
            title="Upload contacts from Excel or CSV"
          >
            Import Customers
          </Button>
          <Button
            variant="primary"
            icon={<PlusIcon className="h-5 w-5" />}
            onClick={handleOpenModal}
            title="Add a new customer"
          >
            Add Customer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-wati-text">{contacts.length}</p>
            <p className="text-sm text-wati-text-light mt-1">Total Customers</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">
              {contacts.filter(c => c.optInStatus === 'opted-in').length}
            </p>
            <p className="text-sm text-wati-text-light mt-1">Active</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-esds-error">
              {contacts.filter(c => c.optInStatus === 'opted-out').length}
            </p>
            <p className="text-sm text-wati-text-light mt-1">Unsubscribed</p>
          </div>
        </Card>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading your customers..." />
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={<UserGroupIcon className="h-16 w-16 text-gray-400" />}
            title="No customers yet"
            description="Add customers to start sending them messages"
            actionLabel="Add First Customer"
            onAction={handleOpenModal}
            secondaryActionLabel="Import from File"
            onSecondaryAction={() => setShowImporter(true)}
          />
        ) : (
          <Table columns={columns} data={contacts} />
        )}
      </Card>

      {showImporter && (
        <ContactImporter
          onClose={() => setShowImporter(false)}
          onSuccess={() => {
            fetchContacts()
            setToast({ show: true, type: 'success', message: 'Contacts imported successfully!' })
          }}
        />
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Contact"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Add Contact
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <SmartPhoneInput
            label="Phone Number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Consent Source"
            name="consentSource"
            value={formData.consentSource}
            onChange={(e) => setFormData({ ...formData, consentSource: e.target.value })}
            placeholder="e.g., Website Form, Manual Entry"
            required
          />
        </form>
      </Modal>

      <Modal
        isOpen={showSmartMapper}
        onClose={() => {
          setShowSmartMapper(false)
          setUploadedData([])
          setExcelHeaders([])
        }}
        title="Smart Excel Mapper"
        size="lg"
      >
        <SmartExcelMapper
          headers={excelHeaders}
          previewData={uploadedData}
          onMappingComplete={handleMappingComplete}
          onCancel={() => {
            setShowSmartMapper(false)
            setUploadedData([])
            setExcelHeaders([])
          }}
        />
      </Modal>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />

      {showSuccess && (
        <SuccessAnimation
          message="Customer added successfully!"
          onClose={() => setShowSuccess(false)}
        />
      )}

      <UndoToast
        show={showUndo}
        message={undoData?.message || 'Action completed'}
        onUndo={() => {
          if (undoData?.action === 'delete') {
            // Restore deleted contact
            contactsAPI.create(undoData.data)
            fetchContacts()
          }
          setShowUndo(false)
          setUndoData(null)
        }}
        onClose={() => {
          setShowUndo(false)
          setUndoData(null)
        }}
      />
    </div>
  )
}

export default Contacts
