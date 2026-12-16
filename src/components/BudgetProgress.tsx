import { CircleAlert } from 'lucide-react'
import type { Budget, Category, Transaction } from '../types'
import { budgetUsage, money, percent } from '../utils/finance'
import { CategoryIcon } from './UI'

export function BudgetProgress({ budget, category, transactions, actions }: {
  budget: Budget; category?: Category; transactions: Transaction[]; actions?: React.ReactNode
}) {
  const { spent, remaining, usage, status } = budgetUsage(budget, transactions)
  const name = category?.name ?? 'Danh mục'
  return <div className={'budget-progress budget-' + status}>
    <div className="budget-name"><div className="transaction-name"><CategoryIcon category={category} /><strong>{name}</strong></div>{actions ?? <span className="budget-percent">{percent(usage)}</span>}</div>
    <div className="progress-meta"><span><strong>{money(spent)}</strong> / {money(budget.limit)}</span>{actions && <span className="budget-percent">{percent(usage)}</span>}</div>
    <progress aria-label={'Sử dụng ngân sách ' + name} aria-valuetext={percent(usage)} max={100} value={Math.min(100, usage)} />
    <div className="budget-detail"><span>{remaining < 0n ? 'Vượt ' : 'Còn lại '}{money(remaining < 0n ? -remaining : remaining)}</span>
      {status !== 'normal' && <strong><CircleAlert size={14} />{status === 'over' ? 'Vượt ngân sách' : 'Đã dùng từ 80%'}</strong>}</div>
  </div>
}
