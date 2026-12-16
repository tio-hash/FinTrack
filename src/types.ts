export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  icon: string
}

export interface Transaction {
  id: string
  title: string
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  note: string
  createdAt: string
  updatedAt: string
}

export interface Budget {
  id: string
  categoryId: string
  month: string
  limit: number
}

export interface AppSettings {
  theme: 'light' | 'dark'
}

export interface AppData {
  version: 1
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  settings: AppSettings
}

export type TransactionDraft = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
export type CategoryDraft = Omit<Category, 'id'>
export type BudgetDraft = Omit<Budget, 'id'>
