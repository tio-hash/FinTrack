import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAccount, useAuth } from '../context/AuthContext'
import { nameError } from '../utils/authValidation'
import { authError } from '../utils/authErrors'
import { AccountField } from './AccountField'

export function NameForm() {
  const { displayName } = useAccount()
  const { updateName } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const name = String(new FormData(event.currentTarget).get('name')).trim()
    setSaved(false)
    setError(nameError(name))
    if (!name) return
    setBusy(true)
    try {
      await updateName(name)
      setSaved(true)
    } catch (reason) {
      setError(authError(reason))
    } finally {
      setBusy(false)
    }
  }

  return <form className="form-stack" onSubmit={saveName} noValidate onChange={() => setSaved(false)}>
    <AccountField key={displayName} label="Họ và tên" name="name" autoComplete="name" initial={displayName} error={error} />
    {saved && <p className="positive" role="status">Đã cập nhật họ tên.</p>}
    <button className="button primary" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu họ tên'}</button>
  </form>
}
