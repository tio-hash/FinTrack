import { createContext, useContext } from 'react'
import type { Account } from '../services/authService'

export interface AuthState {
  user: Account | null
  initializing: boolean
  isAuthenticated: boolean
  isEmailVerified: boolean
  error: string
  creating: boolean
  registrationIssue: string
  sentAt: number
  registerAccount: (name: string, email: string, password: string) => Promise<void>
  resend: () => Promise<void>
  refresh: () => Promise<boolean>
  updateName: (name: string) => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('Thiếu AuthProvider')
  return value
}

export function useAccount() {
  const { user } = useAuth()
  if (!user) throw new Error('Thiếu phiên đăng nhập')
  return user
}
