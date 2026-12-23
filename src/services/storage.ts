import { categoryIcons, defaultCategories } from '../constants/categories'
import type { AppData, BudgetDraft, CategoryDraft, TransactionDraft } from '../types'
import { isAmount, isDate, isMonth } from '../utils/finance'

export function storageKey(uid: string) {
  if (!uid.trim()) throw new Error('Thiếu UID tài khoản.')
  return 'fintrack.data.v1.' + uid
}

export function emptyData(): AppData {
  return { version: 1, transactions: [], categories: defaultCategories(), budgets: [], settings: { theme: 'light' } }
}

type RecordValue = Record<string, unknown>
const isObject = (value: unknown): value is RecordValue => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const hasText = (value: unknown) => typeof value === 'string' && value.trim().length > 0
const isType = (value: unknown) => value === 'income' || value === 'expense'
const isTimestamp = (value: unknown) => typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value

export function validTransaction(value: RecordValue | TransactionDraft) {
  return hasText(value.title) && isType(value.type) && isAmount(value.amount) &&
    hasText(value.categoryId) && isDate(value.date) && typeof value.note === 'string'
}

export function validCategory(value: RecordValue | CategoryDraft) {
  return hasText(value.name) && isType(value.type) && typeof value.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value.color) && typeof value.icon === 'string' && Object.hasOwn(categoryIcons, value.icon)
}

export function validBudget(value: RecordValue | BudgetDraft) {
  return hasText(value.categoryId) && isMonth(value.month) && isAmount(value.limit)
}

function checkedCollection(value: unknown, fields: string[], validate: (item: RecordValue) => boolean) {
  if (!Array.isArray(value)) return false
  const ids = new Set<unknown>()
  return value.every((item: unknown) => {
    if (!isObject(item) || !hasText(item.id) || ids.has(item.id) || !validate(item) ||
      Object.keys(item).some((key) => key !== 'id' && !fields.includes(key))) return false
    ids.add(item.id)
    return true
  })
}

export function parseBackup(input: string): AppData {
  const value: unknown = JSON.parse(input)
  const invalid = 'Tệp JSON FinTrack có cấu trúc hoặc dữ liệu không hợp lệ.'
  if (!isObject(value) || value.version !== 1 || !isObject(value.settings) ||
    (value.settings.theme !== 'light' && value.settings.theme !== 'dark') ||
    Object.keys(value.settings).length !== 1 || Object.keys(value).length !== 5 ||
    !checkedCollection(value.categories, ['name', 'type', 'icon', 'color'], validCategory) ||
    !checkedCollection(value.transactions, ['title', 'type', 'amount', 'categoryId', 'date', 'note', 'createdAt', 'updatedAt'],
      (item) => validTransaction(item) && isTimestamp(item.createdAt) &&
      isTimestamp(item.updatedAt) && String(item.updatedAt) >= String(item.createdAt)) ||
    !checkedCollection(value.budgets, ['categoryId', 'month', 'limit'], validBudget)) throw new Error(invalid)

  const data = value as unknown as AppData
  const categories = new Map(data.categories.map((category) => [category.id, category]))
  const budgetKeys = new Set<string>()
  if (data.transactions.some((transaction) => categories.get(transaction.categoryId)?.type !== transaction.type)) throw new Error(invalid)
  for (const budget of data.budgets) {
    const key = budget.month + ':' + budget.categoryId
    if (categories.get(budget.categoryId)?.type !== 'expense' || budgetKeys.has(key)) throw new Error(invalid)
    budgetKeys.add(key)
  }
  return data
}

export function loadData(uid: string) {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(storageKey(uid))
    return { raw, data: raw === null ? emptyData() : parseBackup(raw), error: '' }
  } catch {
    return { raw, data: emptyData(), error: 'Không thể đọc dữ liệu đã lưu. Dữ liệu cũ vẫn được giữ cho đến khi bạn xác nhận thay thế trong Cài đặt.' }
  }
}

export function saveData(uid: string, data: AppData) {
  const raw = JSON.stringify(data)
  localStorage.setItem(storageKey(uid), raw)
  return raw
}
