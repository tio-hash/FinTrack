import { describe, expect, it, vi } from 'vitest'
import type { TransactionDraft } from '../types'
import { addSampleData, deleteBudget, deleteCategory, deleteTransaction, saveBudget, saveCategory, saveTransaction } from './records'
import { emptyData, loadData, parseBackup, saveData, storageKey } from './storage'

const expense: TransactionDraft = { title: 'Tiền ăn', type: 'expense', date: '2025-02-10', categoryId: 'food', amount: 30_000, note: '' }
const budget = { categoryId: 'food', month: '2025-02', limit: 200_000 }

describe('Quản lý dữ liệu', () => {
  it('thêm, sửa và xóa giao dịch, giữ mã và thời điểm tạo', () => {
    const initial = saveTransaction(emptyData(), expense)
    const [original] = initial.transactions
    const updated = saveTransaction(initial, { ...expense, amount: 50_000 }, original)
    expect(updated.transactions).toHaveLength(1)
    expect(updated.transactions[0]).toMatchObject({ id: original.id, createdAt: original.createdAt, amount: 50_000 })
    expect(initial.transactions[0].amount).toBe(30_000)
    expect(deleteTransaction(updated, original.id).transactions).toEqual([])
    expect(() => saveTransaction(initial, { ...expense, categoryId: 'salary' })).toThrow()
  })

  it('từ chối ngân sách trùng và khóa loại danh mục đang có tham chiếu', () => {
    const data = saveBudget(emptyData(), budget)
    expect(() => saveBudget(data, budget)).toThrow('đã có ngân sách')
    expect(() => deleteCategory(data, 'food')).toThrow()
    const category = data.categories.find((item) => item.id === 'food')!
    expect(() => saveCategory(data, { ...category, type: 'income' }, category)).toThrow()
    const updated = saveBudget(data, { ...budget, limit: 350_000 }, data.budgets[0])
    expect(updated.budgets).toHaveLength(1)
    expect(updated.budgets[0].limit).toBe(350_000)
    expect(deleteCategory(deleteBudget(updated, updated.budgets[0].id), 'food').categories).not.toContainEqual(category)
  })

  it('kiểm tra tệp JSON, quan hệ, ID trùng và ngân sách trùng', () => {
    const data = saveTransaction(saveBudget(emptyData(), budget), expense)
    expect(parseBackup(JSON.stringify(data))).toEqual(data)
    const [transaction] = data.transactions
    const [savedBudget] = data.budgets
    expect(() => parseBackup(JSON.stringify({ ...data, transactions: [transaction, transaction] }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...data, transactions: [{ ...transaction, categoryId: 'bad' }] }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...data, budgets: [savedBudget, { ...savedBudget, id: 'duplicate' }] }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...data, settings: { theme: 'orange' } }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...data, transactions: [{ ...transaction, createdAt: '2025-02-30T00:00:00.000Z' }] }))).toThrow()
  })

  it('thêm dữ liệu mẫu vào dữ liệu hiện tại và giữ ngân sách trùng kỳ', () => {
    const data = saveTransaction(emptyData(), expense)
    const result = addSampleData(data)
    expect(result.transactions).toHaveLength(49)
    expect(result.transactions[0]).toBe(data.transactions[0])
    expect(result.budgets).toHaveLength(3)
    expect(addSampleData(result).budgets).toHaveLength(3)
  })

  it('đọc bản lưu lỗi mà không thay thế nội dung, nhận biết lỗi ghi', () => {
    const setItem = vi.fn().mockImplementation(() => { throw new Error('Quota exceeded') })
    vi.stubGlobal('localStorage', { getItem: () => '{broken', setItem })
    try {
      expect(loadData('A').error).toContain('Không thể đọc')
      expect(setItem).not.toHaveBeenCalled()
      expect(() => saveData('A', emptyData())).toThrow('Quota exceeded')
      expect(setItem).toHaveBeenCalledWith(storageKey('A'), expect.any(String))
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
