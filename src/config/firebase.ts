import { getApps, initializeApp } from 'firebase/app'
import { browserLocalPersistence, browserSessionPersistence, initializeAuth } from 'firebase/auth'
import type { Auth } from 'firebase/auth'

let instance: Auth | undefined

const options = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
}

export function firebaseAuth() {
  if (instance) return instance
  if (Object.values(options).some((value) => !value)) {
    throw new Error('Cấu hình Firebase chưa đầy đủ. Hãy kiểm tra sáu biến VITE_FIREBASE_ trong môi trường chạy.')
  }
  const app = getApps().find((item) => item.name === '[DEFAULT]') ?? initializeApp(options)
  // Use the same stores at startup and sign-in so a new tab needn't migrate an active local session.
  instance = initializeAuth(app, { persistence: [browserLocalPersistence, browserSessionPersistence] })
  instance.languageCode = 'vi'
  return instance
}
