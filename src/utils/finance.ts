import type { Budget, Category, Transaction, TransactionType } from '../types'

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
const decimals = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

export const money = (value: number | bigint) => currency.format(value)
export const percent = (value: number) => decimals.format(value) + '%'
export const dateLabel = (value: string) => value.split('-').reverse().join('/')
export const monthLabel = (value: string) => 'Tháng ' + Number(value.slice(5)) + '/' + value.slice(0, 4)

export function localDate(date = new Date()) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export const currentMonth = () => localDate().slice(0, 7)

export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value.slice(0, 4) !== '0000'
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !isMonth(value.slice(0, 7))) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export const inPeriod = (transactions: Transaction[], period: string) =>
  transactions.filter((transaction) => transaction.date.startsWith(period))

export function totals(transactions: Transaction[]) {
  let income = 0n
  let expense = 0n
  for (const transaction of transactions) {
    if (transaction.type === 'income') income += BigInt(transaction.amount)
    else expense += BigInt(transaction.amount)
  }
  const balance = income - expense
  return { income, expense, balance, savingsRate: income === 0n ? null : Number(balance) / Number(income) * 100 }
}

export function budgetUsage(budget: Budget, transactions: Transaction[]) {
  const spent = transactions.reduce((sum, transaction) => (
    transaction.type === 'expense' && transaction.categoryId === budget.categoryId &&
    transaction.date.startsWith(budget.month) ? sum + BigInt(transaction.amount) : sum
  ), 0n)
  const limit = BigInt(budget.limit)
  const usage = Number(spent) / budget.limit * 100
  return {
    spent, remaining: limit - spent, usage,
    status: spent > limit ? 'over' : spent * 100n >= limit * 80n ? 'near' : 'normal',
  }
}

export function expenseBreakdown(transactions: Transaction[], categories: Category[]) {
  const amounts = new Map<string, bigint>()
  for (const transaction of transactions) {
    if (transaction.type === 'expense') {
      amounts.set(transaction.categoryId, (amounts.get(transaction.categoryId) ?? 0n) + BigInt(transaction.amount))
    }
  }
  return categories.flatMap((category) => {
    const amount = amounts.get(category.id)
    return amount ? [{ ...category, amount, value: Number(amount) }] : []
  }).sort((a, b) => a.amount === b.amount ? 0 : a.amount > b.amount ? -1 : 1)
}

export function recentMonths(end: string, count: number) {
  const [year, month] = end.split('-').map(Number)
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(0)
    date.setFullYear(year, month - count + index, 1)
    return localDate(date).slice(0, 7)
  })
}

export function monthlySeries(transactions: Transaction[], months: string[]) {
  return months.map((month) => {
    const { income, expense } = totals(inPeriod(transactions, month))
    return { month, income: Number(income), expense: Number(expense), incomeAmount: income, expenseAmount: expense }
  })
}

export const newestFirst = (a: Transaction, b: Transaction) =>
  b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)

const normalize = (value: string) => value.toLocaleLowerCase('vi-VN').normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')

export interface TransactionFilters {
  query: string
  type: TransactionType | ''
  categoryId: string
  from: string
  to: string
  sort: 'newest' | 'oldest' | 'highest' | 'lowest'
}

export function filterTransactions(transactions: Transaction[], filters: TransactionFilters) {
  const query = normalize(filters.query.trim())
  const compare = {
    newest: newestFirst,
    oldest: (a: Transaction, b: Transaction) => newestFirst(b, a),
    highest: (a: Transaction, b: Transaction) => b.amount - a.amount || newestFirst(a, b),
    lowest: (a: Transaction, b: Transaction) => a.amount - b.amount || newestFirst(a, b),
  }
  return transactions.filter((transaction) => (
    (!query || normalize(transaction.title + ' ' + transaction.note).includes(query)) &&
    (!filters.type || transaction.type === filters.type) &&
    (!filters.categoryId || transaction.categoryId === filters.categoryId) &&
    (!filters.from || transaction.date >= filters.from) &&
    (!filters.to || transaction.date <= filters.to)
  )).sort(compare[filters.sort])
}
