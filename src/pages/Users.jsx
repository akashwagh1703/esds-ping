import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Select from '../components/Select'
import Badge from '../components/Badge'
import Toast from '../components/Toast'
import { usersAPI } from '../services/api'
import { ROLES, ROLE_PERMISSIONS } from '../services/mockData'
import { formatDate } from '../utils/helpers'
import { PlusIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'

const Users = () => {
  const { hasPermission } = useAuth()
  const [users, setUsers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [loading, setLoading] = useState(true)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    password: ''
  })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await usersAPI.getAll()
      const data = Array.isArray(response.data) ? response.data : []
      setUsers(data)
    } catch (error) {
      console.error('Failed to fetch users:', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const canManageUsers = hasPermission('user.manage')

  const handleOpenModal = (user = null) => {
    if (user) {
      setSelectedUser(user)
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        password: ''
      })
    } else {
      setSelectedUser(null)
      setFormData({ name: '', email: '', role: '', password: '' })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (selectedUser) {
        await usersAPI.update(selectedUser.id, formData)
        setToast({ show: true, type: 'success', message: 'User updated successfully!' })
      } else {
        await usersAPI.create(formData)
        setToast({ show: true, type: 'success', message: 'User created successfully!' })
      }
      setIsModalOpen(false)
      fetchUsers()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Operation failed' })
    }
  }

  const handleToggleStatus = async (userId) => {
    try {
      const user = users.find(u => u.id === userId)
      await usersAPI.update(userId, { status: user.status === 'active' ? 'disabled' : 'active' })
      setToast({ show: true, type: 'success', message: 'User status updated!' })
      fetchUsers()
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to update status' })
    }
  }

  const roleOptions = Object.keys(ROLES).map(key => ({
    value: key,
    label: ROLES[key]
  }))

  const columns = [
    {
      header: 'Name',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">{row.email}</div>
        </div>
      )
    },
    {
      header: 'Role',
      accessor: 'role',
      render: (value) => (
        <span className="text-sm text-gray-900">{ROLES[value]}</span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value) => <Badge variant={value}>{value}</Badge>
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
          {canManageUsers && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenModal(row)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant={row.status === 'active' ? 'danger' : 'success'}
                onClick={() => handleToggleStatus(value)}
              >
                {row.status === 'active' ? 'Disable' : 'Enable'}
              </Button>
            </>
          )}
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage users and their roles</p>
        </div>
        {canManageUsers && (
          <Button
            variant="primary"
            icon={<PlusIcon className="h-5 w-5" />}
            onClick={() => handleOpenModal()}
          >
            Add User
          </Button>
        )}
      </div>

      <Card>
        <Table columns={columns} data={users} />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedUser ? 'Edit User' : 'Add New User'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {selectedUser ? 'Update' : 'Create'}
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
          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          {!selectedUser && (
            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Minimum 6 characters"
              helpText="User will use this to login"
              required
            />
          )}
          <Select
            label="Role"
            name="role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            options={roleOptions}
            required
          />

          {formData.role && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Permissions:</p>
              <ul className="text-xs text-gray-600 space-y-1">
                {ROLE_PERMISSIONS[formData.role]?.map((permission) => (
                  <li key={permission}>• {permission}</li>
                ))}
              </ul>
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

export default Users
