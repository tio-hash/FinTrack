import {
  browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword,
  EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, reload,
  sendEmailVerification, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword,
  signOut, updatePassword, updateProfile, validatePassword,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { firebaseAuth } from '../config/firebase'
import { authError, errorCode } from '../utils/authErrors'

function account(user: User) {
  return {
    uid: user.uid, email: user.email ?? '', displayName: user.displayName ?? '',
    emailVerified: user.emailVerified, created: user.metadata.creationTime, lastLogin: user.metadata.lastSignInTime,
  }
}

export type Account = ReturnType<typeof account>

export function observeSession(onChange: (user: Account | null) => void, onError: () => void) {
  return onAuthStateChanged(firebaseAuth(), (user) => onChange(user ? account(user) : null), onError)
}

export function isVerifiedSession(uid: string) {
  const user = firebaseAuth().currentUser
  return user?.uid === uid && user.emailVerified
}

function current(uid: string) {
  const user = firebaseAuth().currentUser
  if (!user || user.uid !== uid) throw Object.assign(new Error(), { code: 'auth/user-mismatch' })
  return user
}

export async function login(email: string, password: string, remember: boolean) {
  const auth = firebaseAuth()
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
  await signInWithEmailAndPassword(auth, email.trim(), password)
}

export async function register(email: string, password: string) {
  const auth = firebaseAuth()
  await setPersistence(auth, browserSessionPersistence)
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
  return user.uid
}

export async function rename(uid: string, displayName: string) {
  await updateProfile(current(uid), { displayName: displayName.trim() })
  return account(current(uid))
}

export async function refreshAccount(uid: string) {
  const user = current(uid)
  await reload(user)
  if (user.emailVerified) await user.getIdToken(true)
  return account(current(uid))
}

export const resendDelay = 60000

export function lastVerification(uid: string) {
  try {
    const timestamp = Number(sessionStorage.getItem('fintrack.verification.' + uid))
    return timestamp <= Date.now() && timestamp > 0 ? timestamp : 0
  } catch {
    return 0
  }
}

export async function sendVerification(uid: string) {
  await sendEmailVerification(current(uid))
  const sentAt = Date.now()
  try {
    sessionStorage.setItem('fintrack.verification.' + uid, String(sentAt))
  } catch {
    // Keep the in-memory cooldown if this browser blocks session storage.
    return sentAt
  }
  return sentAt
}

export async function requestReset(email: string) {
  try {
    await sendPasswordResetEmail(firebaseAuth(), email.trim())
  } catch (error) {
    if (errorCode(error) !== 'auth/user-not-found') throw error
  }
}

export async function changePassword(uid: string, previous: string, password: string) {
  const user = current(uid)
  const credential = EmailAuthProvider.credential(user.email!, previous)
  await reauthenticateWithCredential(user, credential)
  await updatePassword(current(uid), password)
}

// Firebase enforces the project's policy. Request details only on a policy rejection.
export async function passwordPolicyMessage(error: unknown, password: string) {
  if (errorCode(error) !== 'auth/password-does-not-meet-requirements') return authError(error)
  try {
    const result = await validatePassword(firebaseAuth(), password)
    const rules = result.passwordPolicy.customStrengthOptions
    const missing = [
      result.meetsMinPasswordLength === false && 'ít nhất ' + rules.minPasswordLength + ' ký tự',
      result.meetsMaxPasswordLength === false && 'tối đa ' + rules.maxPasswordLength + ' ký tự',
      result.containsLowercaseLetter === false && 'chữ thường',
      result.containsUppercaseLetter === false && 'chữ hoa',
      result.containsNumericCharacter === false && 'chữ số',
      result.containsNonAlphanumericCharacter === false && 'ký tự đặc biệt',
    ].filter(Boolean)
    if (missing.length) return 'Mật khẩu cần có ' + missing.join(', ') + '.'
  } catch {
    return authError(error)
  }
  return authError(error)
}

export function logout() {
  return signOut(firebaseAuth())
}
