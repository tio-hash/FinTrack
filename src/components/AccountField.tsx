import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface FieldProps {
  label: string
  name: string
  error?: string
  autoComplete: 'name' | 'email' | 'new-password' | 'current-password'
  initial?: string
  onValueChange?: (value: string) => void
}

export function AccountField({ label, name, error, autoComplete, initial, onValueChange }: FieldProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const secret = autoComplete.endsWith('password')
  const type = secret && !visible ? 'password' : autoComplete === 'email' ? 'email' : 'text'
  return <div className="account-field">
    <label htmlFor={id}>{label}</label>
    <div>
      <input id={id} type={type} name={name} autoComplete={autoComplete} defaultValue={initial} required
        onChange={(event) => onValueChange?.(event.currentTarget.value)}
        aria-invalid={!!error} aria-describedby={error ? id + '-error' : undefined} />
      {secret && <button className="icon-button" type="button" aria-label={(visible ? 'Ẩn ' : 'Hiện ') + label.toLowerCase()}
        onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
    </div>
    {error && <small className="negative" role="alert" id={id + '-error'}>{error}</small>}
  </div>
}

export function NewPasswordFields({ errors }: { errors: Record<string, string> }) {
  const [longEnough, setLongEnough] = useState(false)
  return <>
    <div>
      <AccountField name="password" label="Mật khẩu mới" autoComplete="new-password" error={errors.password}
        onValueChange={(value) => setLongEnough(Array.from(value).length >= 8)} />
      <small className={longEnough ? 'positive' : ''}>{longEnough ? 'Đã đủ 8 ký tự' : 'Tối thiểu 8 ký tự'}</small>
    </div>
    <AccountField name="confirm" label="Xác nhận mật khẩu" autoComplete="new-password" error={errors.confirm} />
  </>
}
