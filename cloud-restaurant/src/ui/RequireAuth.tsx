import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useAuthStore } from '../store/auth'
import { useLocation, useNavigate } from 'react-router-dom'

const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { token } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true, state: { from: location } })
    }
  }, [token, navigate, location])

  return <>{children}</>
}

export default RequireAuth
