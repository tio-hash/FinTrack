import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { lastVerification, observeSession, refreshAccount, register, rename, resendDelay, sendVerification } from '../services/authService'
import type { Account } from '../services/authService'
import { authError } from '../utils/authErrors'
import { AuthContext } from './AuthContext'

type Verification = { uid: string; sentAt: number; nameIssue?: string; mailIssue?: string }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null)
  const [initializing, setInitializing] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [verification, setVerification] = useState<Verification>()
  const uid = user?.uid
  const status = verification?.uid === uid ? verification : undefined

  useEffect(() => {
    function fail() {
      setError('Không thể khởi tạo Firebase Authentication. Hãy kiểm tra cấu hình và tải lại trang.')
      setInitializing(false)
    }
    try {
      return observeSession((account) => {
        setUser(account)
        setVerification(account && !account.emailVerified
          ? { uid: account.uid, sentAt: lastVerification(account.uid) }
          : undefined)
        setInitializing(false)
      }, fail)
    } catch (reason) {
      fail()
      if (reason instanceof Error && reason.message.startsWith('Cấu hình Firebase')) setError(reason.message)
    }
  }, [])

  function publish(account: Account) {
    setUser((previous) => previous?.uid === account.uid ? account : previous)
  }

  async function registerAccount(name: string, email: string, password: string) {
    setCreating(true)
    try {
      const id = await register(email, password)
      const result: Verification = { uid: id, sentAt: 0 }
      try {
        publish(await rename(id, name))
      } catch (reason) {
        result.nameIssue = 'Đã tạo tài khoản nhưng chưa lưu được họ tên. ' + authError(reason)
      }
      try {
        result.sentAt = await sendVerification(id)
      } catch (reason) {
        result.mailIssue = 'Chưa gửi được thư xác minh. ' + authError(reason)
      }
      setVerification((previous) => previous?.uid === id ? result : previous)
    } finally {
      setCreating(false)
    }
  }

  async function resend() {
    if (!uid || Date.now() - (status?.sentAt ?? 0) < resendDelay) return
    const sentAt = await sendVerification(uid)
    setVerification((previous) => previous?.uid === uid ? { ...previous, mailIssue: '', sentAt } : previous)
  }

  const refresh = useCallback(async () => {
    if (!uid) return false
    const account = await refreshAccount(uid)
    publish(account)
    return account.emailVerified
  }, [uid])

  async function updateName(name: string) {
    if (uid) publish(await rename(uid, name))
  }

  return <AuthContext.Provider value={{
    user, initializing, isAuthenticated: Boolean(user), isEmailVerified: Boolean(user?.emailVerified),
    error, creating, registerAccount, refresh, resend, updateName,
    registrationIssue: [!user?.displayName && status?.nameIssue, status?.mailIssue].filter(Boolean).join(' '),
    sentAt: status?.sentAt ?? 0,
  }}>{children}</AuthContext.Provider>
}
