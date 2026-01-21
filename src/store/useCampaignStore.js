import { create } from 'zustand'
import { campaignsAPI } from '../services/api'

const useCampaignStore = create((set, get) => ({
  campaigns: [],
  currentCampaign: null,
  loading: false,
  error: null,

  fetchCampaigns: async () => {
    set({ loading: true, error: null })
    try {
      const data = await campaignsAPI.getAll()
      set({ campaigns: data, loading: false })
    } catch (error) {
      set({ loading: false, error: error.message })
    }
  },

  fetchCampaignById: async (id) => {
    set({ loading: true, error: null })
    try {
      const data = await campaignsAPI.getById(id)
      set({ currentCampaign: data, loading: false })
    } catch (error) {
      set({ loading: false, error: error.message })
    }
  },

  createCampaign: async (campaignData) => {
    set({ loading: true, error: null })
    try {
      const newCampaign = await campaignsAPI.create(campaignData)
      set(state => ({ campaigns: [newCampaign, ...state.campaigns], loading: false }))
      return { success: true, data: newCampaign }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  updateCampaign: async (id, campaignData) => {
    set({ loading: true, error: null })
    try {
      const updated = await campaignsAPI.update(id, campaignData)
      set(state => ({
        campaigns: state.campaigns.map(c => c.id === id ? updated : c),
        loading: false
      }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  launchCampaign: async (id) => {
    set({ loading: true, error: null })
    try {
      await campaignsAPI.launch(id)
      set(state => ({
        campaigns: state.campaigns.map(c => c.id === id ? { ...c, status: 'active' } : c),
        loading: false
      }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  pauseCampaign: async (id) => {
    set({ loading: true, error: null })
    try {
      await campaignsAPI.pause(id)
      set(state => ({
        campaigns: state.campaigns.map(c => c.id === id ? { ...c, status: 'paused' } : c),
        loading: false
      }))
      return { success: true }
    } catch (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }
  },

  clearError: () => set({ error: null }),
}))

export default useCampaignStore
