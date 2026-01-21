import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUIStore = create(
  persist(
    (set) => ({
      // Sidebar state
      sidebarCollapsed: false,
      toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      
      // AI Assistant state
      aiAssistantOpen: false,
      toggleAIAssistant: () => set(state => ({ aiAssistantOpen: !state.aiAssistantOpen })),
      setAIAssistantOpen: (open) => set({ aiAssistantOpen: open }),
      
      // Toast notifications
      toasts: [],
      addToast: (toast) => set(state => ({
        toasts: [...state.toasts, { id: Date.now(), ...toast }]
      })),
      removeToast: (id) => set(state => ({
        toasts: state.toasts.filter(t => t.id !== id)
      })),
      
      // Modal state
      modals: {},
      openModal: (modalId) => set(state => ({
        modals: { ...state.modals, [modalId]: true }
      })),
      closeModal: (modalId) => set(state => ({
        modals: { ...state.modals, [modalId]: false }
      })),
      
      // Theme
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      
      // Loading states for global operations
      globalLoading: false,
      setGlobalLoading: (loading) => set({ globalLoading: loading }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
)

export default useUIStore
