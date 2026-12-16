import { Pencil, Trash2 } from 'lucide-react'
import { typeLabels } from '../constants/categories'
import type { Category, Transaction } from '../types'
import { dateLabel, money } from '../utils/finance'
import { CategoryIcon } from './UI'

export function TransactionTable({ transactions, categories, onEdit, onDelete }: {
  transactions: Transaction[]
  categories: Category[]
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
}) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Bảng giao dịch">
    <table><thead><tr><th>Giao dịch</th><th>Danh mục</th><th>Ngày</th><th className="align-end">Số tiền</th>{onEdit && <th className="align-end">Thao tác</th>}</tr></thead>
      <tbody>{transactions.map((transaction) => {
        const category = categories.find((item) => item.id === transaction.categoryId)
        const income = transaction.type === 'income'
        return <tr key={transaction.id}>
          <td><div className="transaction-name"><CategoryIcon category={category} /><div><strong>{transaction.title}</strong><small>{transaction.note || typeLabels[transaction.type]}</small></div></div></td>
          <td><span className="category-tag">{category?.name ?? 'Chưa phân loại'}</span></td>
          <td className="muted nowrap">{dateLabel(transaction.date)}</td>
          <td className={'align-end nowrap amount ' + (income ? 'positive' : 'negative')}>{income ? '+' : '−'}{money(transaction.amount)}</td>
          {onEdit && <td><div className="row-actions">
            <button className="icon-button" aria-label={'Sửa ' + transaction.title} onClick={() => onEdit(transaction)}><Pencil size={16} /></button>
            <button className="icon-button delete-icon" aria-label={'Xóa ' + transaction.title} onClick={() => onDelete?.(transaction)}><Trash2 size={16} /></button>
          </div></td>}
        </tr>
      })}</tbody>
    </table>
  </div>
}
