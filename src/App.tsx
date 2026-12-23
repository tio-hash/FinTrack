import { lazy, Suspense } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { AuthLayout } from './layouts/AuthLayout'
import { AuthForm } from './pages/AuthForm'
import { VerifyEmail } from './pages/VerifyEmail'

const FinanceApp = lazy(() => import('./FinanceApp'))
const destinations = ['/', '/giao-dich', '/thu-nhap', '/chi-tieu', '/danh-muc', '/ngan-sach', '/bao-cao', '/cai-dat', '/tai-khoan']
const loading = <div className="auth-loading" role="status">Đang mở FinTrack…</div>

export default function App() {
  const { user, error, initializing, isEmailVerified } = useAuth()
  const { pathname, state } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const mode = path === '/dang-ky' ? 'register' : path === '/quen-mat-khau' ? 'reset' : path === '/dang-nhap' ? 'login' : null
  const verifying = path === '/xac-minh-email'
  const from = destinations.includes(state?.from) ? state.from : '/'

  if (error) return <AuthLayout><h1>Chưa thể mở FinTrack</h1><p role="alert">{error}</p></AuthLayout>
  if (initializing) return loading
  if (!user) {
    if (mode) return <AuthLayout><AuthForm mode={mode} key={mode} /></AuthLayout>
    return <Navigate replace to="/dang-nhap" state={{ from: destinations.includes(path) ? path : '/' }} />
  }
  if (!isEmailVerified) {
    if (verifying) return <AuthLayout><VerifyEmail key={user.uid} /></AuthLayout>
    return <Navigate replace to="/xac-minh-email" state={{ from: destinations.includes(path) ? path : from }} />
  }
  if (mode || verifying) return <Navigate replace to={from} />
  return <Suspense fallback={loading}><FinanceApp key={user.uid} uid={user.uid} /></Suspense>
}
