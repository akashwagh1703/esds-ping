import { create } from 'zustand'
import { notificationsAPI } from '../services/api'

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null })
    try {
      const data = await notificationsAPI.getAll()
      const unreadCount = data.filter(n => !n.read).length
      set({ notifications: data, unreadCount, loading: false })
    } catch (error) {
      set({ loading: false, error: error.message })
    }
  },

  markAsRead: async (id) => {
    try {
      await notificationsAPI.markAsRead(id)
      set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }))
    } catch (error) {
      set({ error: error.message })
    }
  },

  markAllAsRead: async () => {
    try {
      await notificationsAPI.markAllAsRead()
      set(state => ({
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0
      }))
    } catch (error) {
      set({ error: error.message })
    }
  },

  deleteNotification: async (id) => {
    try {
      await notificationsAPI.delete(id)
      set(state => ({
        notifications: state.notifications.filter(n => n.id !== id)
      }))
    } catch (error) {
      set({ error: error.message })
    }
  },

  addNotification: (notification) => {
    set(state => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }))
  },

  clearError: () => set({ error: null }),
}))

export default useNotificationStore
