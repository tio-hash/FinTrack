const credentials = 'Email hoặc mật khẩu không chính xác.'
const messages: Record<string, string> = {
  'auth/invalid-email': 'Địa chỉ email không hợp lệ.',
  'auth/invalid-credential': credentials,
  'auth/invalid-login-credentials': credentials,
  'auth/user-not-found': credentials,
  'auth/wrong-password': credentials,
  'auth/email-already-in-use': 'Email đã được sử dụng. Hãy đăng nhập hoặc đặt lại mật khẩu.',
  'auth/weak-password': 'Mật khẩu quá yếu. Hãy chọn mật khẩu mạnh hơn.',
  'auth/password-does-not-meet-requirements': 'Mật khẩu chưa đáp ứng chính sách của dự án.',
  'auth/user-disabled': 'Tài khoản đã bị vô hiệu hóa.',
  'auth/too-many-requests': 'Có quá nhiều yêu cầu. Vui lòng thử lại sau.',
  'auth/network-request-failed': 'Lỗi kết nối. Hãy kiểm tra mạng và thử lại.',
  'auth/requires-recent-login': 'Vui lòng đăng nhập lại để tiếp tục.',
  'auth/user-token-expired': 'Phiên đã hết hạn. Vui lòng đăng nhập lại.',
  'auth/user-mismatch': 'Phiên đã thay đổi. Vui lòng thử lại.',
  'auth/operation-not-allowed': 'Dự án chưa cho phép phương thức xác thực này.',
  'auth/unauthorized-domain': 'Tên miền chưa được Firebase cấp phép.',
  'auth/invalid-api-key': 'Cấu hình khóa Firebase không hợp lệ.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Cấu hình khóa Firebase không hợp lệ.',
  'auth/configuration-not-found': 'Hãy kiểm tra cấu hình Firebase Authentication.',
  'auth/expired-action-code': 'Liên kết đã hết hạn. Hãy yêu cầu liên kết mới.',
  'auth/invalid-action-code': 'Liên kết không hợp lệ hoặc đã được sử dụng.',
  'auth/web-storage-unsupported': 'Trình duyệt đang chặn lưu phiên đăng nhập.',
}

export function errorCode(error: unknown) {
  return error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
}

export function authError(error: unknown) {
  const code = errorCode(error)
  return Object.hasOwn(messages, code) ? messages[code] : 'Không thể hoàn tất xác thực. Vui lòng thử lại.'
}
