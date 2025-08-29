import axios from 'axios'
import { useAuthStore } from '../store/auth'

// Use same-origin by default so the browser only talks to :5173.
// Vite dev server proxies API calls to the backend (see vite.config.ts).
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/'

export const api = axios.create({
  baseURL: API_BASE_URL,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}
