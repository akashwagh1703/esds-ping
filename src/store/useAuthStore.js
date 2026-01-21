import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '../services/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      // Actions
      login: async (credentials) => {
        set({ loading: true, error: null })
        try {
          const data = await authAPI.login(credentials)
          localStorage.setItem('authToken', data.token)
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
          })
          return { success: true }
        } catch (error) {
          set({ loading: false, error: error.message })
          return { success: false, error: error.message }
        }
      },

      register: async (userData) => {
        set({ loading: true, error: null })
        try {
          const data = await authAPI.register(userData)
          localStorage.setItem('authToken', data.token)
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
          })
          return { success: true }
        } catch (error) {
          set({ loading: false, error: error.message })
          return { success: false, error: error.message }
        }
      },

      logout: () => {
        localStorage.removeItem('authToken')
        localStorage.removeItem('user')
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null,
        })
      },

      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData },
        }))
      },

      clearError: () => {
        set({ error: null })
      },

      // Check if user has permission
      hasPermission: (permission) => {
        const { user } = get()
        if (!user || !user.role) return false

        const rolePermissions = {
          'Super Admin': ['*'],
          'Marketing Admin': ['campaign.*', 'template.*', 'contact.*', 'report.view'],
          'HR Admin': ['campaign.*', 'contact.*', 'report.view'],
          'HR Executive': ['campaign.view', 'contact.*', 'template.view'],
          'Viewer': ['*.view'],
        }

        const permissions = rolePermissions[user.role] || []

        // Super Admin has all permissions
        if (permissions.includes('*')) return true

        // Check exact permission
        if (permissions.includes(permission)) return true

        // Check wildcard permissions
        const [resource, action] = permission.split('.')
        return permissions.some(p => {
          const [pResource, pAction] = p.split('.')
          if (pResource === resource && pAction === '*') return true
          if (pResource === '*' && pAction === action) return true
          return false
        })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

export default useAuthStore
