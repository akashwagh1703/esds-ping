import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Toast from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { contactGroupsAPI, contactsAPI } from '../services/api'
import { formatDate } from '../utils/helpers'
import { UserGroupIcon, PlusIcon, TrashIcon, UsersIcon } from '@heroicons/react/24/outline'

const ContactGroups = () => {
  const [groups, setGroups] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isAddContactsModalOpen, setIsAddContactsModalOpen] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [selectedContacts, setSelectedContacts] = useState([])
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [formData, setFormData] = useState({ name: '', description: '' })

  useEffect(() => {
    fetchGroups()
    fetchContacts()
  }, [])

  const fetchGroups = async () => {
    setLoading(true)
    try {
      const response = await contactGroupsAPI.getAll()
      console.log('Groups API Response:', response)
      const data = Array.isArray(response.data) ? response.data : []
      console.log('Groups Data:', data)
      setGroups(data)
    } catch (error) {
      console.error('Fetch groups error:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load groups' })
    } finally {
      setLoading(false)
    }
  }

  const fetchContacts = async () => {
    try {
      const response = await contactsAPI.getAll()
      setContacts(response.data || [])
    } catch (error) {
      console.error('Failed to fetch contacts:', error)
    }
  }

  const handleCreateGroup = async (e) => {
    e.preventDefault()
    try {
      await contactGroupsAPI.create(formData)
      setToast({ show: true, type: 'success', message: 'Group created successfully' })
      setIsCreateModalOpen(false)
      setFormData({ name: '', description: '' })
      fetchGroups()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to create group' })
    }
  }

  const handleAddContacts = async () => {
    if (selectedContacts.length === 0) {
      setToast({ show: true, type: 'error', message: 'Select at least one contact' })
      return
    }

    try {
      await contactGroupsAPI.addContacts(selectedGroup.id, selectedContacts)
      setToast({ show: true, type: 'success', message: `Added ${selectedContacts.length} contacts to group` })
      setIsAddContactsModalOpen(false)
      setSelectedContacts([])
      fetchGroups()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to add contacts' })
    }
  }

  const handleDeleteGroup = async (groupId) => {
    if (!confirm('Delete this group? Contacts will not be deleted.')) return

    try {
      await contactGroupsAPI.delete(groupId)
      setToast({ show: true, type: 'success', message: 'Group deleted' })
      fetchGroups()
    } catch (error) {
      setToast({ show: true, type: 'error', message: 'Failed to delete group' })
    }
  }

  const handleOpenAddContacts = (group) => {
    setSelectedGroup(group)
    setSelectedContacts([])
    setIsAddContactsModalOpen(true)
  }

  const toggleContactSelection = (contactId) => {
    setSelectedContacts(prev =>
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    )
  }

  const columns = [
    {
      header: 'Group Name',
      accessor: 'name',
      render: (value) => <span className="font-medium text-gray-900">{value}</span>
    },
    {
      header: 'Description',
      accessor: 'description',
      render: (value) => <span className="text-sm text-gray-500">{value || 'N/A'}</span>
    },
    {
      header: 'Contacts',
      accessor: 'contactCount',
      render: (value) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value || 0} contacts
        </span>
      )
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
          <Button
            size="sm"
            variant="outline"
            icon={<UsersIcon className="h-4 w-4" />}
            onClick={() => handleOpenAddContacts(row)}
          >
            Add Contacts
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<TrashIcon className="h-4 w-4" />}
            onClick={() => handleDeleteGroup(value)}
            className="text-red-600 hover:text-red-700"
          >
            Delete
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-wati-text">Contact Groups</h1>
          <p className="text-sm text-wati-text-light mt-1">Organize contacts into groups for targeted campaigns</p>
        </div>
        <Button
          variant="primary"
          icon={<PlusIcon className="h-5 w-5" />}
          onClick={() => setIsCreateModalOpen(true)}
        >
          Create Group
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-wati-text">{groups.length}</p>
            <p className="text-sm text-wati-text-light mt-1">Total Groups</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">
              {groups.reduce((sum, g) => sum + (g.contactCount || 0), 0)}
            </p>
            <p className="text-sm text-wati-text-light mt-1">Total Contacts in Groups</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{contacts.length}</p>
            <p className="text-sm text-wati-text-light mt-1">Available Contacts</p>
          </div>
        </Card>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner message="Loading groups..." />
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<UserGroupIcon className="h-16 w-16 text-gray-400" />}
            title="No groups yet"
            description="Create groups to organize your contacts for targeted campaigns"
            actionLabel="Create First Group"
            onAction={() => setIsCreateModalOpen(true)}
          />
        ) : (
          <Table columns={columns} data={groups} />
        )}
      </Card>

      {/* Create Group Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Contact Group"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateGroup}>
              Create Group
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <Input
            label="Group Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., VIP Customers, Newsletter Subscribers"
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-primary focus:border-transparent"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe this group..."
            />
          </div>
        </form>
      </Modal>

      {/* Add Contacts Modal */}
      <Modal
        isOpen={isAddContactsModalOpen}
        onClose={() => setIsAddContactsModalOpen(false)}
        title={`Add Contacts to "${selectedGroup?.name}"`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddContactsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddContacts}>
              Add {selectedContacts.length} Contact{selectedContacts.length !== 1 ? 's' : ''}
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <p className="text-sm text-gray-600 mb-4">
            Select contacts to add to this group. You can select multiple contacts.
          </p>
          <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
            {contacts.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No contacts available. Add contacts first.
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {contacts.map((contact) => (
                  <label
                    key={contact.id}
                    className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedContacts.includes(contact.id)}
                      onChange={() => toggleContactSelection(contact.id)}
                      className="h-4 w-4 text-wati-primary focus:ring-wati-primary border-gray-300 rounded"
                    />
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">{contact.name}</p>
                      <p className="text-xs text-gray-500">{contact.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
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

export default ContactGroups
