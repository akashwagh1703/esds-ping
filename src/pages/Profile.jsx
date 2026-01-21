import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Card from '../components/Card'
import Input from '../components/Input'
import Button from '../components/Button'
import { authAPI, mediaAPI } from '../services/api'
import {
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  KeyIcon,
  CameraIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const Profile = () => {
  const { user, setUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: ''
  })

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || '',
        department: user.department || ''
      })
    }
  }, [user])

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const updateData = {
        name: profileData.name,
        phone: profileData.phone,
        department: profileData.department
      }
      const result = await authAPI.updateProfile(updateData)
      setUser(result.user)
      setToast({ show: true, message: 'Profile updated successfully!', type: 'success' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    } catch (error) {
      setToast({ show: true, message: error.message || 'Failed to update profile', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000)
    }
  }

  const handleProfilePicUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    try {
      const uploadResult = await mediaAPI.upload(file)
      console.log('Upload result:', uploadResult)
      
      // Handle both response structures
      const imageUrl = uploadResult.media?.url || uploadResult.url
      console.log('Profile picture URL:', imageUrl)
      
      const result = await authAPI.updateProfile({ profilePicture: imageUrl })
      console.log('Update profile result:', result)
      
      // Update user in context and localStorage
      const updatedUser = { ...user, profilePicture: result.user.profilePicture || imageUrl }
      setUser(updatedUser)
      
      setToast({ show: true, message: 'Profile picture updated!', type: 'success' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    } catch (error) {
      console.error('Upload error:', error)
      // Don't redirect on error, just show toast
      setToast({ show: true, message: error.message || 'Failed to upload picture', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setToast({ show: true, message: 'Passwords do not match!', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000)
      return
    }
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      setToast({ show: true, message: 'Password changed successfully!', type: 'success' })
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    } catch (error) {
      setToast({ show: true, message: error.message || 'Failed to change password', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000)
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile Information', icon: UserCircleIcon },
    { id: 'security', name: 'Security', icon: KeyIcon }
  ]

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      {/* Toast Notification */}
      {toast.show && (
        <div className={clsx(
          "fixed top-20 right-8 px-6 py-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-slide-down z-50",
          toast.type === 'success'
            ? "bg-green-50 border-green-200 text-green-800"
            : "bg-red-50 border-red-200 text-red-800"
        )}>
          <CheckCircleIcon className="h-5 w-5" />
          <p className="font-semibold text-sm">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-wati-text tracking-tight mb-2">My Profile</h1>
        <p className="text-wati-text-light">Manage your account settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1 h-fit">
          <div className="text-center animate-slide-up">
            <div className="relative inline-block mb-4">
              {user?.profilePicture ? (
                <img
                  src={`http://localhost:5000${user.profilePicture}`}
                  alt={user.name}
                  className="w-32 h-32 rounded-full object-cover shadow-xl ring-4 ring-wati-green/20"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-wati-green to-wati-green-dark flex items-center justify-center text-white text-4xl font-bold shadow-xl ring-4 ring-wati-green/20">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              <button className="absolute bottom-0 right-0 bg-white p-2.5 rounded-full shadow-lg border-2 border-wati-green/20 hover:border-wati-green hover:bg-wati-green/5 transition-all duration-200 group" type="button" onClick={() => document.getElementById('profilePicInput').click()}>
                <CameraIcon className="h-5 w-5 text-wati-green group-hover:scale-110 transition-transform" />
              </button>
              <input
                id="profilePicInput"
                type="file"
                accept="image/*"
                onChange={handleProfilePicUpload}
                className="hidden"
              />
            </div>
            <h2 className="text-2xl font-bold text-wati-text mb-1">{user?.name}</h2>
            <p className="text-sm text-wati-text-light mb-1">{user?.email}</p>
            <div className="inline-block px-4 py-1.5 bg-gradient-to-r from-wati-green/10 to-wati-green-dark/10 rounded-full mt-3">
              <p className="text-sm font-semibold text-wati-green">
                {user?.role?.replace('_', ' ') || 'User'}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-wati-border/50 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <EnvelopeIcon className="h-5 w-5 text-wati-text-light" />
              <span className="text-wati-text">{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <PhoneIcon className="h-5 w-5 text-wati-text-light" />
              <span className="text-wati-text">{user?.phone || 'Not provided'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <BriefcaseIcon className="h-5 w-5 text-wati-text-light" />
              <span className="text-wati-text">{user?.department || 'Not provided'}</span>
            </div>
          </div>
        </Card>

        {/* Settings Card */}
        <Card className="lg:col-span-2">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-wati-border/50 pb-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "flex items-center gap-2 px-4 py-3 rounded-t-xl font-semibold text-sm transition-all duration-200 relative",
                  activeTab === tab.id
                    ? "text-wati-green bg-wati-green/5"
                    : "text-wati-text-light hover:text-wati-green hover:bg-wati-green/5"
                )}
              >
                <tab.icon className="h-5 w-5" />
                {tab.name}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-wati-green to-wati-green-dark" />
                )}
              </button>
            ))}
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileUpdate} className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  name="name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  required
                />
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  value={profileData.email}
                  disabled
                  readOnly
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                />
                <Input
                  label="Department"
                  name="department"
                  value={profileData.department}
                  onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Changes
                </Button>
              </div>
            </form>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <form onSubmit={handlePasswordChange} className="space-y-6 animate-fade-in">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-800 font-medium">
                  🔒 Password must be at least 8 characters long and include uppercase, lowercase, and numbers.
                </p>
              </div>

              <div className="space-y-6">
                <Input
                  label="Current Password"
                  name="currentPassword"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
                <Input
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                />
                <Input
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Change Password
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}

export default Profile
