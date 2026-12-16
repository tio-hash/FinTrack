import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { TransactionTable } from '../components/TransactionTable'
import { Confirm, Empty, PageIntro } from '../components/UI'
import { typeLabels } from '../constants/categories'
import { useApp } from '../context/AppContext'
import { deleteTransaction } from '../services/records'
import type { Transaction, TransactionType } from '../types'
import { filterTransactions, money, totals } from '../utils/finance'
import type { TransactionFilters } from '../utils/finance'

const initialFilters: TransactionFilters = { query: '', type: '', categoryId: '', from: '', to: '', sort: 'newest' }
const pageSize = 10

export function Transactions({ type }: { type?: TransactionType }) {
  const { data, commit, openTransaction } = useApp()
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState<Transaction>()
  const scope = type ?? filters.type
  const categories = data.categories.filter((category) => !scope || category.type === scope)
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to)
  const filtered = invalidRange ? [] : filterTransactions(data.transactions, { ...filters, type: scope })
  const summary = totals(filtered)
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const start = (currentPage - 1) * pageSize

  function change(patch: Partial<TransactionFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }

  const title = type ? typeLabels[type] : 'Giao dịch'
  return <>
    <PageIntro title={title} description="Tìm kiếm, theo dõi và quản lý các khoản thu chi của bạn."
      action={<button className="button secondary" onClick={() => openTransaction(type)}><Plus size={18} /> Thêm {type ? typeLabels[type].toLowerCase() : 'giao dịch'}</button>} />
    <div className="transaction-totals panel">
      {type !== 'expense' && <div><span>Tổng thu nhập</span><strong className="positive">{money(summary.income)}</strong></div>}
      {type !== 'income' && <div><span>Tổng chi tiêu</span><strong className="negative">{money(summary.expense)}</strong></div>}
      {!type && <div><span>Số dư theo bộ lọc</span><strong>{money(summary.balance)}</strong></div>}
    </div>
    <section className="panel" aria-label="Danh sách giao dịch">
      <div className="filters">
        <label className="search-field">Tìm kiếm<span><Search size={17} /><input type="search" value={filters.query} onChange={(event) => change({ query: event.target.value })} placeholder="Tên hoặc ghi chú" /></span></label>
        {!type && <label>Loại<select value={filters.type} onChange={(event) => change({ type: event.target.value as TransactionFilters['type'], categoryId: '' })}>
          <option value="">Tất cả</option><option value="income">Thu nhập</option><option value="expense">Chi tiêu</option>
        </select></label>}
        <label>Danh mục<select value={filters.categoryId} onChange={(event) => change({ categoryId: event.target.value })}>
          <option value="">Tất cả danh mục</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select></label>
        <label>Từ ngày<input type="date" value={filters.from} onChange={(event) => change({ from: event.target.value })} /></label>
        <label>Đến ngày<input type="date" value={filters.to} onChange={(event) => change({ to: event.target.value })} /></label>
        <label>Sắp xếp<select value={filters.sort} onChange={(event) => change({ sort: event.target.value as TransactionFilters['sort'] })}>
          <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="highest">Số tiền giảm dần</option><option value="lowest">Số tiền tăng dần</option>
        </select></label>
      </div>
      {invalidRange && <p role="alert" className="filter-error">Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.</p>}
      {filtered.length ? <TransactionTable transactions={filtered.slice(start, start + pageSize)} categories={data.categories} onEdit={(transaction) => openTransaction(undefined, transaction)} onDelete={setDeleting} />
        : <Empty title="Chưa có giao dịch phù hợp" description="Đổi bộ lọc hoặc thêm giao dịch mới."
          action={<button className="button secondary" onClick={() => { setFilters(initialFilters); setPage(1) }}>Đặt lại bộ lọc</button>} />}
      {filtered.length > 0 && <div className="pagination">
        <span>Hiển thị {start + 1}–{Math.min(start + pageSize, filtered.length)} / {filtered.length} giao dịch</span>
        {pages > 1 && <div><button className="icon-button" aria-label="Trang trước" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={18} /></button>
          <span>{currentPage} / {pages}</span><button className="icon-button" aria-label="Trang tiếp theo" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={18} /></button></div>}
      </div>}
    </section>
    {deleting && <Confirm title="Xóa giao dịch?" description={deleting.title + ' sẽ bị xóa khỏi lịch sử giao dịch.'} onClose={() => setDeleting(undefined)}
      onConfirm={() => { if (commit((current) => deleteTransaction(current, deleting.id), 'Đã xóa giao dịch.')) setDeleting(undefined) }} />}
  </>
}
