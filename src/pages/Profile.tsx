import { useState } from 'react'
import type { FormEvent } from 'react'
import { BadgeCheck } from 'lucide-react'
import { AccountField, NewPasswordFields } from '../components/AccountField'
import { Avatar, LogoutButton } from '../components/AccountMenu'
import { NameForm } from '../components/NameForm'
import { PageIntro } from '../components/UI'
import { useAccount } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { changePassword, passwordPolicyMessage } from '../services/authService'
import { passwordErrors } from '../utils/authValidation'
import { errorCode } from '../utils/authErrors'

function PasswordForm() {
  const { uid } = useAccount()
  const { notify } = useApp()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [revision, setRevision] = useState(0)

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    const current = String(fields.get('current'))
    const password = String(fields.get('password'))
    const issues = {
      current: current ? '' : 'Hãy nhập mật khẩu hiện tại.',
      ...passwordErrors(password, String(fields.get('confirm'))),
    }
    setErrors(issues)
    if (Object.values(issues).some(Boolean)) return
    setBusy(true)
    try {
      await changePassword(uid, current, password)
      notify('Đã đổi mật khẩu.')
    } catch (error) {
      if (['auth/wrong-password', 'auth/invalid-credential', 'auth/invalid-login-credentials'].includes(errorCode(error))) {
        setErrors({ current: 'Mật khẩu hiện tại không chính xác.' })
      } else {
        setErrors({ form: await passwordPolicyMessage(error, password) })
      }
    } finally {
      setRevision((value) => value + 1)
      setBusy(false)
    }
  }

  return <form className="form-stack" key={revision} noValidate onSubmit={handlePassword}>
    <AccountField name="current" label="Mật khẩu hiện tại" autoComplete="current-password" error={errors.current} />
    <NewPasswordFields errors={errors} />
    {errors.form && <p role="alert" className="negative">{errors.form}</p>}
    <button disabled={busy} className="button primary">{busy ? 'Đang cập nhật…' : 'Đổi mật khẩu'}</button>
  </form>
}

export function Profile() {
  const user = useAccount()
  return <>
    <PageIntro title="Hồ sơ cá nhân" action={<LogoutButton />} />
    <div className="two-column">
      <section className="panel profile-panel">
        <div className="profile-summary"><Avatar /><div><h2>{user.displayName || 'Tài khoản'}</h2>
          <p>{user.email}</p><span className="positive"><BadgeCheck size={16} /> Đã xác minh email</span></div></div>
        <dl>
          {user.created && <><dt>Ngày tạo tài khoản</dt><dd>{new Date(user.created).toLocaleString('vi-VN')}</dd></>}
          {user.lastLogin && <><dt>Lần đăng nhập gần nhất</dt><dd>{new Date(user.lastLogin).toLocaleString('vi-VN')}</dd></>}
        </dl>
        <NameForm />
      </section>
      <section className="panel profile-panel"><h2>Đổi mật khẩu</h2><PasswordForm /></section>
    </div>
  </>
}
