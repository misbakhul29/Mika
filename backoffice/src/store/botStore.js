import { create } from 'zustand'
import api from '../lib/api'

export const useBotStore = create((set, get) => ({
  bots: [],
  currentBot: null,
  loading: false,
  error: null,

  fetchBots: async (workspaceId) => {
    set({ loading: true, error: null })
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }
      const response = await api.get(`/bots?workspaceId=${workspaceId}`)
      set({ bots: response.data.data, loading: false })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch bots', loading: false })
    }
  },

  fetchBot: async (id) => {
    set({ loading: true, error: null })
    try {
      const response = await api.get(`/bots/${id}`)
      set({ currentBot: response.data.data, loading: false })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch bot', loading: false })
    }
  },

  createBot: async (data) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post('/bots', data)
      set((state) => ({ 
        bots: [...state.bots, response.data.data], 
        loading: false 
      }))
      return response.data.data
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to create bot', loading: false })
      throw error
    }
  },

  updateBot: async (id, data) => {
    set({ loading: true, error: null })
    try {
      const response = await api.put(`/bots/${id}`, data)
      set((state) => ({
        bots: state.bots.map((bot) => (bot._id === id ? response.data.data : bot)),
        currentBot: response.data.data,
        loading: false,
      }))
      return response.data.data
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to update bot', loading: false })
      throw error
    }
  },

  deleteBot: async (id) => {
    set({ loading: true, error: null })
    try {
      await api.delete(`/bots/${id}`)
      set((state) => ({
        bots: state.bots.filter((bot) => bot._id !== id),
        loading: false,
      }))
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to delete bot', loading: false })
      throw error
    }
  },

  regenerateApiKey: async (id) => {
    try {
      const response = await api.post(`/bots/${id}/regenerate-key`)
      set((state) => ({
        bots: state.bots.map((bot) => 
          bot._id === id ? { ...bot, apiKey: response.data.apiKey } : bot
        ),
        currentBot: state.currentBot?._id === id 
          ? { ...state.currentBot, apiKey: response.data.apiKey }
          : state.currentBot,
      }))
      return response.data.apiKey
    } catch (error) {
      throw error
    }
  },
}))
