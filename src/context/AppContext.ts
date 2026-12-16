import { createContext, useContext } from 'react'
import type { AppData, Transaction, TransactionType } from '../types'

export interface AppContextValue {
  data: AppData
  storageError: string
  commit: (update: (data: AppData) => AppData, message: string, replace?: boolean) => boolean
  notify: (message: string, error?: boolean) => void
  openTransaction: (type?: TransactionType, transaction?: Transaction) => void
}

export const AppContext = createContext<AppContextValue | null>(null)
export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('Thiếu AppContext')
  return context
}
