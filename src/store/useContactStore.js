import { create } from 'zustand'
import { contactsAPI } from '../services/api'

const useContactStore = create((set, get) => ({
  contacts: [],
  selectedContacts: [],
  currentContact: null,
  loading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
  filters: { search: '', status: 'all', tag: 'all' },

  fetchContacts: async (params = {}) => {
    set({ loading: true, error: null })
    try {
      const { filters, pagination } = get()
      const data = await contactsAPI.getAll({ ...filters, ...pagination, ...params })
      set({ contacts: data.contacts || data, pagination: data.pagination || pagination, loading: false })
    } catch (error) {
      set({ loading: false, error: error.message })
    }
  },

  createContact: async (contactData) => {
    set({ loading: true, error: null })
    try {
      const newContact = await contactsAPI.create(contactData)
      set(state => ({ contacts: [newContact, ...state.contacts], loading: false }))
      return { success: true, data: newContact }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  updateContact: async (id, contactData) => {
    set({ loading: true, error: null })
    try {
      const updated = await contactsAPI.update(id, contactData)
      set(state => ({ contacts: state.contacts.map(c => c.id === id ? updated : c), loading: false }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  deleteContact: async (id) => {
    set({ loading: true, error: null })
    try {
      await contactsAPI.delete(id)
      set(state => ({ contacts: state.contacts.filter(c => c.id !== id), loading: false }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  bulkDeleteContacts: async (ids) => {
    set({ loading: true, error: null })
    try {
      await contactsAPI.bulkDelete(ids)
      set(state => ({ contacts: state.contacts.filter(c => !ids.includes(c.id)), selectedContacts: [], loading: false }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  toggleContactSelection: (id) => set(state => ({
    selectedContacts: state.selectedContacts.includes(id) 
      ? state.selectedContacts.filter(cid => cid !== id)
      : [...state.selectedContacts, id]
  })),

  selectAllContacts: () => set(state => ({ selectedContacts: state.contacts.map(c => c.id) })),
  clearSelection: () => set({ selectedContacts: [] }),
  
  setFilter: (key, value) => {
    set(state => ({ filters: { ...state.filters, [key]: value }, pagination: { ...state.pagination, page: 1 } }))
    setTimeout(() => get().fetchContacts(), 0)
  },

  setPage: (page) => {
    set(state => ({ pagination: { ...state.pagination, page } }))
    get().fetchContacts()
  },

  clearError: () => set({ error: null }),
}))

export default useContactStore
