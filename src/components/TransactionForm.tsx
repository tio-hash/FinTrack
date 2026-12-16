import { useState } from 'react'
import type { FormEvent } from 'react'
import { useApp } from '../context/AppContext'
import { saveTransaction } from '../services/records'
import type { Transaction, TransactionType } from '../types'
import { localDate } from '../utils/finance'
import { Modal } from './UI'

export function TransactionForm({ type: initialType, transaction, onClose }: {
  type?: TransactionType; transaction?: Transaction; onClose: () => void
}) {
  const { data, commit } = useApp()
  const [type, setType] = useState<TransactionType>(transaction?.type ?? initialType ?? 'expense')
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? '')
  const categories = data.categories.filter((category) => category.type === type)

  function changeType(next: TransactionType) {
    if (next === type) return
    setType(next)
    setCategoryId('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const draft = {
      title: String(fields.get('title')).trim(), type, amount: Number(fields.get('amount')),
      categoryId, date: String(fields.get('date')), note: String(fields.get('note')).trim(),
    }
    if (commit((current) => saveTransaction(current, draft, transaction), transaction ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch.')) onClose()
  }

  return <Modal title={transaction ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch'} onClose={onClose}>
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="segmented" role="group" aria-label="Loại giao dịch">
        <button type="button" aria-pressed={type === 'expense'} disabled={Boolean(initialType && !transaction && type === 'income')} onClick={() => changeType('expense')}>Chi tiêu</button>
        <button type="button" aria-pressed={type === 'income'} disabled={Boolean(initialType && !transaction && type === 'expense')} onClick={() => changeType('income')}>Thu nhập</button>
      </div>
      <label>Tên giao dịch<input name="title" defaultValue={transaction?.title} required maxLength={160} placeholder="Ví dụ: Mua đồ dùng" /></label>
      <div className="form-grid">
        <label>Số tiền (₫)<input name="amount" type="number" min="1" step="1" max={Number.MAX_SAFE_INTEGER} defaultValue={transaction?.amount} required /></label>
        <label>Ngày giao dịch<input name="date" type="date" defaultValue={transaction?.date ?? localDate()} required /></label>
      </div>
      <label>Danh mục<select name="category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
        <option value="">Chọn danh mục</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select></label>
      {categories.length === 0 && <p className="muted">Hãy tạo danh mục phù hợp trước khi thêm giao dịch.</p>}
      <label>Ghi chú<textarea name="note" defaultValue={transaction?.note} rows={3} maxLength={1000} /></label>
      <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Hủy</button><button className="button primary" disabled={categories.length === 0}>Lưu giao dịch</button></div>
    </form>
  </Modal>
}
