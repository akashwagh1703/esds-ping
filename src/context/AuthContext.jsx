import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI, settingsAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [companyName, setCompanyName] = useState('WATI Platform')

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('authToken')
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
    
    // Fetch company name from settings
    const fetchCompanyName = async () => {
      try {
        const response = await settingsAPI.get()
        const settings = response.data.settings || response
        if (settings.general?.companyName) {
          setCompanyName(settings.general.companyName)
        }
      } catch (error) {
        console.error('Failed to fetch company name:', error)
      }
    }
    
    if (storedToken) {
      fetchCompanyName()
    }
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password })
      const userData = {
        ...response.data.user,
        permissions: response.data.user.permissions || [
          'campaign.create',
          'campaign.approve',
          'campaign.send',
          'template.manage',
          'user.manage',
          'report.view',
          'ai.use'
        ]
      }
      const token = response.data.token

      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('authToken', token)
      
      return userData
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      localStorage.removeItem('user')
      localStorage.removeItem('authToken')
    }
  }

  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false
    return user.permissions.includes(permission)
  }

  const hasAnyPermission = (permissions) => {
    if (!user || !user.permissions) return false
    return permissions.some(permission => user.permissions.includes(permission))
  }

  const updateUser = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const value = {
    user,
    setUser: updateUser,
    login,
    logout,
    hasPermission,
    hasAnyPermission,
    loading,
    companyName,
    setCompanyName
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
