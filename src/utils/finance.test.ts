import { describe, expect, it } from 'vitest'
import type { Transaction } from '../types'
import { budgetUsage, filterTransactions, isAmount, isDate, monthlySeries, recentMonths, totals } from './finance'

const base: Transaction = {
  id: '1', title: 'Ăn tối', date: '2025-02-10', categoryId: 'food', note: 'Đồ ăn',
  type: 'expense', amount: 800, createdAt: '2025-02-10T09:00:00.000Z', updatedAt: '2025-02-10T09:00:00.000Z',
}

describe('Tính toán tài chính', () => {
  it('tính thu nhập, chi tiêu, số dư và tỷ lệ tiết kiệm', () => {
    expect(totals([base, { ...base, type: 'income', amount: 2000 }])).toEqual({
      income: 2000n, expense: 800n, balance: 1200n, savingsRate: 60,
    })
    expect(totals([base])).toEqual({ income: 0n, expense: 800n, balance: -800n, savingsRate: null })
    expect(totals([]).savingsRate).toBeNull()
  })

  it('giữ số dư chính xác khi tổng vượt giới hạn số nguyên an toàn', () => {
    const maximum = { ...base, type: 'income' as const, amount: Number.MAX_SAFE_INTEGER }
    const rows = [maximum, maximum, { ...maximum, amount: 1 }, { ...base, amount: 2 }]
    expect(totals(rows).balance).toBe(2n * BigInt(Number.MAX_SAFE_INTEGER) - 1n)
  })

  it('chỉ tính ngân sách cho chi tiêu thuộc danh mục và tháng', () => {
    const budget = { id: 'budget', month: '2025-02', categoryId: 'food', limit: 1000 }
    const rows = [base, { ...base, type: 'income' as const }, { ...base, date: '2025-03-01' }, { ...base, categoryId: 'bills' }]
    expect(budgetUsage(budget, rows)).toEqual({ spent: 800n, remaining: 200n, usage: 80, status: 'near' })
    expect(budgetUsage(budget, [{ ...base, amount: 1000 }]).status).toBe('near')
    expect(budgetUsage(budget, [{ ...base, amount: 1100 }]).status).toBe('over')
    expect(budgetUsage(budget, []).status).toBe('normal')
  })

  it('tạo chuỗi tháng qua giao thừa và giữ tháng trống', () => {
    const months = recentMonths('2025-02', 3)
    expect(months).toEqual(['2024-12', '2025-01', '2025-02'])
    expect(monthlySeries([base], months).map((item) => item.expense)).toEqual([0, 0, 800])
  })

  it('tìm kiếm không dấu, lọc thời gian và sắp xếp số tiền', () => {
    const rows = [base, { ...base, id: '2', amount: 1200 }, { ...base, id: '3', date: '2025-03-01' }]
    const result = filterTransactions(rows, { query: 'do an', type: 'expense', categoryId: 'food', from: '2025-02-10', to: '2025-02-28', sort: 'highest' })
    expect(result.map((item) => item.id)).toEqual(['2', '1'])
  })

  it('từ chối ngày không tồn tại và số tiền không hợp lệ', () => {
    expect(isDate('2024-02-29')).toBe(true)
    expect(isDate('2025-02-29')).toBe(false)
    expect(isDate('2025-04-31')).toBe(false)
    expect(isAmount(Number.MAX_SAFE_INTEGER)).toBe(true)
    for (const value of [0, -1, 1.2, Infinity, Number.MAX_SAFE_INTEGER + 1, '100']) expect(isAmount(value)).toBe(false)
  })
})
