import { useCallback, useEffect, useRef, useState } from 'react'
import { MailCheck } from 'lucide-react'
import { useAccount, useAuth } from '../context/AuthContext'
import { logout, resendDelay } from '../services/authService'
import { authError } from '../utils/authErrors'
import { NameForm } from '../components/NameForm'

export function VerifyEmail() {
  const user = useAccount()
  const { registrationIssue, sentAt, creating, refresh, resend } = useAuth()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [now, setNow] = useState(Date.now)
  const pending = useRef(false)
  const seconds = Math.max(0, Math.ceil((sentAt + resendDelay - Math.max(now, sentAt)) / 1000))

  useEffect(() => {
    if (!sentAt || Date.now() >= sentAt + resendDelay) return
    const timer = window.setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= sentAt + resendDelay) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [sentAt])

  const perform = useCallback(async (action: 'check' | 'resend' | 'logout' | 'focus') => {
    if (pending.current || creating) return
    pending.current = true
    setBusy(true)
    try {
      if (action === 'logout') await logout()
      else if (action === 'resend') {
        await resend()
        setNow(Date.now())
        setNotice('Đã gửi lại email xác minh.')
      } else if (!await refresh() && action === 'check') {
        setNotice('Email chưa được xác minh. Hãy mở liên kết trong thư và thử lại.')
      }
    } catch (error) {
      setNotice(authError(error))
    } finally {
      pending.current = false
      setBusy(false)
    }
  }, [creating, refresh, resend])

  useEffect(() => {
    const check = () => { if (!document.hidden) void perform('focus') }
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [perform])

  return <>
    <MailCheck size={38} className="positive" />
    <h1>Xác minh địa chỉ email</h1>
    <p>Kiểm tra hộp thư đến và thư rác của <strong>{user.email}</strong>. Mở liên kết xác minh rồi quay lại đây.</p>
    {creating ? <p role="status">Đang hoàn tất hồ sơ và gửi thư…</p> : <>
      {registrationIssue && <p role="alert" className="negative">{registrationIssue}</p>}
      {!user.displayName && <NameForm />}
    </>}
    {notice && <p role="status">{notice}</p>}
    <div className="form-stack">
      <button className="button primary" disabled={busy || creating} onClick={() => perform('check')}>Tôi đã xác minh</button>
      <button className="button secondary" disabled={busy || creating || seconds > 0} onClick={() => perform('resend')}>
        Gửi lại email xác minh{seconds > 0 && ' (' + seconds + ' giây)'}</button>
      <button className="text-link" disabled={busy || creating} onClick={() => perform('logout')}>Đăng xuất</button>
    </div>
  </>
}
