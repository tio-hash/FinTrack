import { describe, expect, it } from 'vitest'
import { authError } from './authErrors'
import { nameError, passwordErrors, validEmail } from './authValidation'

describe('Tài khoản', () => {
  it.each(['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'proton.me', 'mailinator.com', 'sv.uni.edu.vn', 'congty.vn'])('chấp nhận địa chỉ có dấu cộng tại %s', (domain) => {
    expect(validEmail('  hoc.sinh+ky1@' + domain + '  ')).toBe(true)
  })
  it.each(['', '@example.org', 'a b@example.org', 'a@b@c.org', 'a@b..com', 'a@.org', 'a@b.'])('loại email sai %s', (value) => {
    expect(validEmail(value)).toBe(false)
  })
  it('kiểm tra họ tên, mật khẩu ngắn và xác nhận nguyên văn', () => {
    expect(nameError('  ')).toBeTruthy()
    expect(nameError('Trần Ánh')).toBe('')
    expect(passwordErrors('1234567', '1234567').password).toBeTruthy()
    const input = ' ' + 'Á!'.repeat(50) + ' '
    expect(passwordErrors(input, input.trim()).confirm).toBeTruthy()
    expect(passwordErrors(input, input)).toEqual({ password: '', confirm: '' })
  })
  it('dùng thông báo chung và ẩn chi tiết lỗi SDK', () => {
    for (const code of ['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password']) {
      expect(authError({ code })).toBe('Email hoặc mật khẩu không chính xác.')
    }
    expect(authError({ code: 'auth/network-request-failed' })).toContain('kết nối')
    expect(authError({ code: 'auth/too-many-requests' })).toContain('quá nhiều')
    expect(authError(new Error('technical details'))).not.toContain('technical details')
  })
})
