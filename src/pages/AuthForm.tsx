import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AccountField, NewPasswordFields } from '../components/AccountField'
import { useAuth } from '../context/AuthContext'
import { login, passwordPolicyMessage, requestReset } from '../services/authService'
import { authError, errorCode } from '../utils/authErrors'
import { nameError, passwordErrors, validEmail } from '../utils/authValidation'

const forms = {
  login: ['Chào mừng trở lại', 'Đăng nhập để tiếp tục quản lý tài chính của bạn.', 'Đăng nhập'],
  register: ['Tạo tài khoản', 'Dùng email bạn có thể truy cập để xác minh tài khoản.', 'Đăng ký'],
  reset: ['Quên mật khẩu', 'Nhập email để nhận hướng dẫn đặt lại mật khẩu.', 'Gửi liên kết đặt lại mật khẩu'],
}

export function AuthForm({ mode }: { mode: keyof typeof forms }) {
  const { state } = useLocation()
  const { registerAccount, creating } = useAuth()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [title, description, action] = forms[mode]
  const registering = mode === 'register'
  const signingIn = mode === 'login'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || creating) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).trim()
    const name = String(fields.get('name') ?? '').trim()
    const password = String(fields.get('password') ?? '')
    const issues: Record<string, string> = {}
    if (!validEmail(email)) issues.email = 'Vui lòng nhập địa chỉ email hợp lệ.'
    if (signingIn && !password) issues.password = 'Vui lòng nhập mật khẩu.'
    if (registering) {
      issues.name = nameError(name)
      Object.assign(issues, passwordErrors(password, String(fields.get('confirm'))))
    }
    setSent(false)
    setErrors(issues)
    if (Object.values(issues).some(Boolean)) return
    setBusy(true)
    try {
      if (registering) await registerAccount(name, email, password)
      else if (signingIn) await login(email, password, fields.has('remember'))
      else {
        await requestReset(email)
        setSent(true)
      }
    } catch (error) {
      const code = errorCode(error)
      if (code === 'auth/invalid-email' || code === 'auth/email-already-in-use') setErrors({ email: authError(error) })
      else if (registering && code.includes('password')) setErrors({ password: await passwordPolicyMessage(error, password) })
      else setErrors({ form: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  return <>
    <h1>{title}</h1><p>{description}</p>
    <form className="form-stack" noValidate onSubmit={handleSubmit} aria-busy={busy}>
      {registering && <AccountField name="name" label="Họ và tên" autoComplete="name" error={errors.name} />}
      <AccountField name="email" label="Địa chỉ email" autoComplete="email" error={errors.email} />
      {registering && <NewPasswordFields errors={errors} />}
      {signingIn && <>
        <AccountField name="password" label="Mật khẩu" autoComplete="current-password" error={errors.password} />
        <div className="auth-actions"><label><input name="remember" type="checkbox" />Ghi nhớ đăng nhập</label>
          <Link state={state} to="/quen-mat-khau">Quên mật khẩu?</Link></div>
      </>}
      {errors.form && <p className="negative" role="alert">{errors.form}</p>}
      {sent && <p role="status" className="positive">Nếu địa chỉ email này đã được đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.</p>}
      <button className="button primary" disabled={busy || creating}>{busy ? 'Đang xử lý…' : action}</button>
    </form>
    <div className="auth-footer">{signingIn ? <>Chưa có tài khoản? <Link state={state} to="/dang-ky">Đăng ký</Link></> :
      <>{registering && 'Đã có tài khoản? '}<Link state={state} to="/dang-nhap">{registering ? 'Đăng nhập' : 'Quay lại đăng nhập'}</Link></>}</div>
  </>
}
