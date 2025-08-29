import { create } from 'zustand'

export interface UserProfile {
  id: number
  username: string
  email?: string
  avatar_url?: string
}

interface AuthState {
  token: string | null
  sessionId: string | null
  user: UserProfile | null
  setAuth: (token: string, sessionId: string | null, user: UserProfile) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('jwt_token'),
  sessionId: localStorage.getItem('session_id'),
  user: localStorage.getItem('user')
    ? JSON.parse(localStorage.getItem('user') as string)
    : null,
  setAuth: (token, sessionId, user) => {
    localStorage.setItem('jwt_token', token)
    if (sessionId) localStorage.setItem('session_id', sessionId)
    localStorage.setItem('user', JSON.stringify(user))
    set({ token, sessionId, user })
  },
  clear: () => {
    localStorage.removeItem('jwt_token')
    localStorage.removeItem('session_id')
    localStorage.removeItem('user')
    set({ token: null, sessionId: null, user: null })
  },
}))
