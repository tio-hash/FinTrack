import { BriefcaseBusiness, Car, CircleEllipsis, Coffee, Gift, GraduationCap, HeartPulse, House, Laptop, ReceiptText, ShoppingBag, Sparkles, Ticket, TrendingUp, Wallet } from 'lucide-react'
import type { Category, TransactionType } from '../types'

export const categoryIcons = {
  BriefcaseBusiness, Car, CircleEllipsis, Coffee, Gift, GraduationCap, HeartPulse,
  House, Laptop, ReceiptText, ShoppingBag, Sparkles, Ticket, TrendingUp, Wallet,
}

export const categoryColors = ['#00876b', '#63be9e', '#78a7e8', '#8a70cd', '#e7a45d', '#d66f85', '#5f7695', '#ddc061', '#529ba0']

const defaults: [string, string, TransactionType, keyof typeof categoryIcons, number][] = [
  ['salary', 'Lương', 'income', 'BriefcaseBusiness', 0],
  ['bonus', 'Thưởng', 'income', 'Gift', 1],
  ['freelance', 'Làm thêm', 'income', 'Laptop', 2],
  ['investment', 'Đầu tư', 'income', 'TrendingUp', 3],
  ['allowance', 'Trợ cấp', 'income', 'Wallet', 4],
  ['misc-income', 'Thu nhập khác', 'income', 'CircleEllipsis', 6],
  ['food', 'Ăn uống', 'expense', 'Coffee', 0],
  ['transport', 'Di chuyển', 'expense', 'Car', 2],
  ['shopping', 'Mua sắm', 'expense', 'ShoppingBag', 3],
  ['housing', 'Nhà ở', 'expense', 'House', 1],
  ['education', 'Học tập', 'expense', 'GraduationCap', 4],
  ['fun', 'Giải trí', 'expense', 'Ticket', 5],
  ['health', 'Sức khỏe', 'expense', 'HeartPulse', 8],
  ['bills', 'Hóa đơn', 'expense', 'ReceiptText', 7],
  ['misc-expense', 'Chi tiêu khác', 'expense', 'CircleEllipsis', 6],
]

export function defaultCategories(): Category[] {
  return defaults.map(([id, name, type, icon, color]) => ({ id, name, type, icon, color: categoryColors[color] }))
}

export const typeLabels = { income: 'Thu nhập', expense: 'Chi tiêu' }
