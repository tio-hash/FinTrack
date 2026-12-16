import type { AppData, Budget, BudgetDraft, Category, CategoryDraft, Transaction, TransactionDraft } from '../types'
import { currentMonth, localDate, recentMonths } from '../utils/finance'
import { validBudget, validCategory, validTransaction } from './storage'

const id = () => crypto.randomUUID()

export function saveTransaction(data: AppData, draft: TransactionDraft, existing?: Transaction): AppData {
  if (!validTransaction(draft) || !data.categories.some((category) => category.id === draft.categoryId && category.type === draft.type)) {
    throw new Error('Hãy kiểm tra tên, số tiền nguyên dương, ngày và danh mục giao dịch.')
  }
  const now = new Date().toISOString()
  const transaction = { ...draft, id: existing?.id ?? id(), createdAt: existing?.createdAt ?? now, updatedAt: now }
  return {
    ...data,
    transactions: existing ? data.transactions.map((item) => item.id === existing.id ? transaction : item) : [...data.transactions, transaction],
  }
}

export const deleteTransaction = (data: AppData, id: string): AppData =>
  ({ ...data, transactions: data.transactions.filter((item) => item.id !== id) })

export const categoryInUse = (data: AppData, id: string) =>
  data.transactions.some((item) => item.categoryId === id) || data.budgets.some((item) => item.categoryId === id)

export function saveCategory(data: AppData, draft: CategoryDraft, existing?: Category): AppData {
  if (!validCategory(draft)) throw new Error('Hãy nhập tên, loại, màu và biểu tượng hợp lệ.')
  if (existing && existing.type !== draft.type && categoryInUse(data, existing.id)) {
    throw new Error('Hãy chuyển các giao dịch và ngân sách liên quan trước khi đổi loại danh mục.')
  }
  const category = { ...draft, id: existing?.id ?? id() }
  return {
    ...data,
    categories: existing ? data.categories.map((item) => item.id === existing.id ? category : item) : [...data.categories, category],
  }
}

export function deleteCategory(data: AppData, id: string): AppData {
  if (categoryInUse(data, id)) throw new Error('Danh mục đang được giao dịch hoặc ngân sách sử dụng.')
  return { ...data, categories: data.categories.filter((item) => item.id !== id) }
}

export function saveBudget(data: AppData, draft: BudgetDraft, existing?: Budget): AppData {
  if (!validBudget(draft) || !data.categories.some((category) => category.id === draft.categoryId && category.type === 'expense')) {
    throw new Error('Hãy chọn tháng, danh mục chi tiêu và hạn mức nguyên dương hợp lệ.')
  }
  if (data.budgets.some((item) => item.id !== existing?.id && item.month === draft.month && item.categoryId === draft.categoryId)) {
    throw new Error('Danh mục này đã có ngân sách trong tháng đã chọn.')
  }
  const budget = { ...draft, id: existing?.id ?? id() }
  return {
    ...data,
    budgets: existing ? data.budgets.map((item) => item.id === existing.id ? budget : item) : [...data.budgets, budget],
  }
}

export const deleteBudget = (data: AppData, id: string): AppData =>
  ({ ...data, budgets: data.budgets.filter((item) => item.id !== id) })

export function addSampleData(data: AppData): AppData {
  const entries = [
    ['Lương tháng', 'income', 'Lương', 18500000],
    ['Thiết kế tự do', 'income', 'Làm thêm', 2600000],
    ['Tiền thuê nhà', 'expense', 'Nhà ở', 5200000],
    ['Đi chợ cuối tuần', 'expense', 'Ăn uống', 1380000],
    ['Mua đồ dùng cá nhân', 'expense', 'Mua sắm', 1730000],
    ['Đổ xăng và gửi xe', 'expense', 'Di chuyển', 820000],
    ['Điện, nước và internet', 'expense', 'Hóa đơn', 1100000],
    ['Cà phê cuối tuần', 'expense', 'Ăn uống', 350000],
  ] as const
  const result = { ...data, categories: [...data.categories], transactions: [...data.transactions], budgets: [...data.budgets] }
  const month = currentMonth()
  const now = new Date().toISOString()
  recentMonths(month, 6).forEach((period, monthIndex) => {
    entries.forEach(([title, type, name, amount], index) => {
      let category = result.categories.find((item) => item.type === type && item.name === name)
      if (!category) {
        category = { id: id(), name, type, color: '#00876b', icon: 'Wallet' }
        result.categories.push(category)
      }
      const day = Math.min(index * 3 + 1, period === month ? Number(localDate().slice(-2)) : 27)
      result.transactions.push({
        id: id(), title, type, amount: Math.round(amount * (0.7 + monthIndex * 0.06 + (index % 2) * 0.05)),
        categoryId: category.id, date: period + '-' + String(day).padStart(2, '0'), note: 'Dữ liệu mẫu', createdAt: now, updatedAt: now,
      })
    })
  })
  for (const [name, limit] of [['Ăn uống', 2000000], ['Mua sắm', 1500000], ['Nhà ở', 6000000]] as const) {
    const category = result.categories.find((item) => item.name === name && item.type === 'expense')
    if (category && !result.budgets.some((item) => item.month === month && item.categoryId === category.id)) {
      result.budgets.push({ id: id(), categoryId: category.id, month, limit })
    }
  }
  return result
}
