import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, UserRound } from 'lucide-react'
import { useAccount } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { logout } from '../services/authService'
import { authError } from '../utils/authErrors'

export function Avatar() {
  const { displayName, email } = useAccount()
  const name = displayName.trim().split(/\s+/).at(-1) || email
  return <span className="avatar" aria-hidden="true">{Array.from(name)[0]?.toLocaleUpperCase('vi') || 'F'}</span>
}

export function LogoutButton() {
  const { notify } = useApp()
  const [busy, setBusy] = useState(false)
  async function handleLogout() {
    setBusy(true)
    try {
      await logout()
    } catch (error) {
      notify(authError(error), true)
      setBusy(false)
    }
  }
  return <button className="button secondary" disabled={busy} onClick={handleLogout}><LogOut size={16} /> Đăng xuất</button>
}

export function AccountMenu() {
  const user = useAccount()
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!panel.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <div ref={panel} className="account-menu" onKeyDown={(event) => {
    if (event.key === 'Escape') {
      setOpen(false)
      panel.current?.querySelector('button')?.focus()
    }
  }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <button aria-expanded={open} aria-label="Menu tài khoản" onClick={() => setOpen(!open)}><Avatar /></button>
    {open && <div className="panel account-popover">
      <strong>{user.displayName || 'Tài khoản'}</strong><small>{user.email}</small>
      <Link to="/tai-khoan" className="button secondary" onClick={() => setOpen(false)}><UserRound size={16} /> Hồ sơ cá nhân</Link>
      <LogoutButton />
    </div>}
  </div>
}
