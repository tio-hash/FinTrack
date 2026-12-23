export function validEmail(email: string) {
  const [local, domain, extra] = email.trim().split('@')
  if (!local || !domain || extra !== undefined || /\s/u.test(local)) return false
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  const labels = domain.split('.')
  return labels.length > 1 && labels.every((label) => /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label))
}

export function passwordErrors(password: string, confirm: string) {
  return {
    password: Array.from(password).length < 8 ? 'Mật khẩu cần ít nhất 8 ký tự.' : '',
    confirm: password !== confirm ? 'Mật khẩu xác nhận chưa khớp.' : '',
  }
}

export const nameError = (name: string) => name.trim() ? '' : 'Vui lòng nhập họ và tên.'
