import { randomUUID } from 'node:crypto'
import { expect, type Page } from '@playwright/test'

const host = 'http://127.0.0.1:9099'
export const credentials = () => ({ email: 'demo+' + randomUUID() + '@example.org', password: randomUUID() + 'Aa1!' })
type Credentials = ReturnType<typeof credentials>

async function emulatorRequest(action: string, payload: object) {
  const response = await fetch(host + '/identitytoolkit.googleapis.com/v1/accounts:' + action + '?key=demo-only', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Auth Emulator từ chối thao tác ' + action)
  return response.json()
}

export async function applyEmailAction(email: string, newPassword?: string) {
  const response = await fetch(host + '/emulator/v1/projects/demo-fintrack/oobCodes')
  const { oobCodes }: { oobCodes: { email: string; oobCode: string; requestType: string }[] } = await response.json()
  const type = newPassword ? 'PASSWORD_RESET' : 'VERIFY_EMAIL'
  const code = oobCodes.find((item) => item.email === email && item.requestType === type)
  if (!code) throw new Error('Chưa có thư tương ứng trong Auth Emulator.')
  await emulatorRequest(newPassword ? 'resetPassword' : 'update', { oobCode: code.oobCode, newPassword })
}

export async function createVerified() {
  const account = credentials()
  const { idToken, localId } = await emulatorRequest('signUp', { ...account, returnSecureToken: true })
  await emulatorRequest('sendOobCode', { idToken, requestType: 'VERIFY_EMAIL' })
  await applyEmailAction(account.email)
  return { ...account, uid: String(localId) }
}

export async function loginAs(page: Page, account: Credentials, remember = false) {
  await expect(page.getByRole('heading', { name: 'Chào mừng trở lại' })).toBeVisible()
  await page.getByLabel('Địa chỉ email').fill(account.email)
  await page.getByLabel('Mật khẩu', { exact: true }).fill(account.password)
  await page.getByLabel('Ghi nhớ đăng nhập').setChecked(remember)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
}

export async function logoutFromMenu(page: Page) {
  await page.getByRole('button', { name: 'Menu tài khoản' }).click()
  await page.getByRole('banner').getByRole('button', { name: 'Đăng xuất' }).click()
  await page.waitForURL('**/dang-nhap')
}
