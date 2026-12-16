import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { BudgetProgress } from '../components/BudgetProgress'
import { Confirm, Empty, Modal, PageIntro } from '../components/UI'
import { useApp } from '../context/AppContext'
import { deleteBudget, saveBudget } from '../services/records'
import type { Budget } from '../types'
import { budgetUsage, currentMonth, money } from '../utils/finance'

function BudgetForm({ budget, month, onSaved, onClose }: { budget?: Budget; month: string; onSaved: (month: string) => void; onClose: () => void }) {
  const { data, commit } = useApp()
  const categories = data.categories.filter((category) => category.type === 'expense')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const draft = { categoryId: String(fields.get('category')), month: String(fields.get('month')), limit: Number(fields.get('limit')) }
    if (commit((current) => saveBudget(current, draft, budget), budget ? 'Đã cập nhật ngân sách.' : 'Đã thêm ngân sách.')) onSaved(draft.month)
  }

  return <Modal title={budget ? 'Chỉnh sửa ngân sách' : 'Thêm ngân sách'} onClose={onClose}>
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>Danh mục chi tiêu<select name="category" defaultValue={budget?.categoryId ?? ''} required><option value="">Chọn danh mục</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label>Tháng<input name="month" type="month" defaultValue={budget?.month ?? month} required /></label>
      <label>Hạn mức (₫)<input name="limit" type="number" min="1" step="1" max={Number.MAX_SAFE_INTEGER} defaultValue={budget?.limit} required /></label>
      {!categories.length && <p className="muted">Hãy tạo danh mục chi tiêu trước khi lập ngân sách.</p>}
      <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Hủy</button><button className="button primary" disabled={!categories.length}>Lưu ngân sách</button></div>
    </form>
  </Modal>
}

export function Budgets() {
  const { data, commit } = useApp()
  const [month, setMonth] = useState(currentMonth)
  const [editor, setEditor] = useState<{ budget?: Budget } | null>(null)
  const [deleting, setDeleting] = useState<Budget>()
  const budgets = data.budgets.filter((item) => item.month === month)
  const limit = budgets.reduce((sum, budget) => sum + BigInt(budget.limit), 0n)
  const spent = budgets.reduce((sum, budget) => sum + budgetUsage(budget, data.transactions).spent, 0n)
  const findCategory = (id: string) => data.categories.find((category) => category.id === id)

  return <>
    <PageIntro title="Ngân sách" description="Đặt hạn mức chi tiêu theo tháng cho từng danh mục."
      action={<button className="button primary" onClick={() => setEditor({})}><Plus size={18} /> Thêm ngân sách</button>} />
    <div className="period-controls"><label>Tháng theo dõi<input type="month" value={month} onChange={(event) => { if (event.target.value) setMonth(event.target.value) }} /></label></div>
    <div className="transaction-totals panel"><div><span>Tổng hạn mức</span><strong>{money(limit)}</strong></div>
      <div><span>Đã chi trong ngân sách</span><strong>{money(spent)}</strong></div><div><span>Còn lại</span><strong className={limit < spent ? 'negative' : 'positive'}>{money(limit - spent)}</strong></div></div>
    {budgets.length ? <div className="budget-grid">{budgets.map((budget) => {
      const category = findCategory(budget.categoryId)
      return <section className="panel budget-card" key={budget.id}><BudgetProgress budget={budget} category={category} transactions={data.transactions} actions={<div className="row-actions">
        <button className="icon-button" aria-label={'Sửa ngân sách ' + category?.name} onClick={() => setEditor({ budget })}><Pencil size={16} /></button>
        <button className="icon-button delete-icon" aria-label={'Xóa ngân sách ' + category?.name} onClick={() => setDeleting(budget)}><Trash2 size={16} /></button>
      </div>} /></section>
    })}</div> : <div className="panel"><Empty title="Chưa có ngân sách trong tháng" description="Đặt hạn mức cho một danh mục để theo dõi số tiền đã chi." action={<button className="button primary" onClick={() => setEditor({})}>Tạo ngân sách</button>} /></div>}
    {editor && <BudgetForm budget={editor.budget} month={month} onClose={() => setEditor(null)} onSaved={(value) => { setMonth(value); setEditor(null) }} />}
    {deleting && <Confirm title="Xóa ngân sách?" description={'Hạn mức của danh mục ' + (findCategory(deleting.categoryId)?.name ?? '') + ' sẽ bị xóa.'} onClose={() => setDeleting(undefined)}
      onConfirm={() => { if (commit((current) => deleteBudget(current, deleting.id), 'Đã xóa ngân sách.')) setDeleting(undefined) }} />}
  </>
}
