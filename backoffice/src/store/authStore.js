import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../lib/api'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password })
        const { token, user } = response.data
        
        localStorage.setItem('token', token)
        set({ user, token, isAuthenticated: true })
        
        return response.data
      },

      register: async (data) => {
        const response = await api.post('/auth/register', data)
        const { token, user } = response.data
        
        localStorage.setItem('token', token)
        set({ user, token, isAuthenticated: true })
        
        return response.data
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isAuthenticated: false })
      },

      fetchUser: async () => {
        try {
          const response = await api.get('/auth/me')
          set({ user: response.data.user, isAuthenticated: true })
        } catch (error) {
          set({ user: null, token: null, isAuthenticated: false })
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
