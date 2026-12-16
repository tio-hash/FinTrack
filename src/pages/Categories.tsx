import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { CategoryIcon, Confirm, Empty, Modal, PageIntro } from '../components/UI'
import { categoryColors, categoryIcons, typeLabels } from '../constants/categories'
import { useApp } from '../context/AppContext'
import { categoryInUse, deleteCategory, saveCategory } from '../services/records'
import type { Category, TransactionType } from '../types'

const iconNames: Record<keyof typeof categoryIcons, string> = {
  BriefcaseBusiness: 'Cặp tài liệu', Car: 'Ô tô', CircleEllipsis: 'Khác', Coffee: 'Cà phê',
  Gift: 'Quà tặng', GraduationCap: 'Học tập', HeartPulse: 'Sức khỏe', House: 'Nhà',
  Laptop: 'Máy tính', ReceiptText: 'Hóa đơn', ShoppingBag: 'Túi mua sắm',
  Sparkles: 'Ngôi sao', Ticket: 'Vé', TrendingUp: 'Tăng trưởng', Wallet: 'Ví',
}

function CategoryForm({ category, onClose }: { category?: Category; onClose: () => void }) {
  const { data, commit } = useApp()
  const [color, setColor] = useState(category?.color ?? categoryColors[0])
  const [icon, setIcon] = useState(category?.icon ?? 'Wallet')
  const used = Boolean(category && categoryInUse(data, category.id))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const draft = {
      name: String(fields.get('name')).trim(), type: used && category ? category.type : fields.get('type') as TransactionType, color, icon,
    }
    if (commit((current) => saveCategory(current, draft, category), category ? 'Đã cập nhật danh mục.' : 'Đã thêm danh mục.')) onClose()
  }

  return <Modal title={category ? 'Chỉnh sửa danh mục' : 'Thêm danh mục'} onClose={onClose}>
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>Tên danh mục<input name="name" defaultValue={category?.name} required maxLength={80} /></label>
      <label>Loại danh mục<select name="type" defaultValue={category?.type ?? 'expense'} disabled={used}><option value="expense">Chi tiêu</option><option value="income">Thu nhập</option></select></label>
      {used && <p className="muted">Danh mục đang được sử dụng nên loại danh mục đã khóa.</p>}
      <fieldset><legend>Màu sắc</legend><div className="choice-grid">
        {categoryColors.map((choice, index) => <button key={choice} type="button" aria-label={'Màu ' + (index + 1)} aria-pressed={choice === color} className="swatch" style={{ backgroundColor: choice }} onClick={() => setColor(choice)} />)}
        <label className="custom-color">Màu tùy chỉnh<input type="color" value={color} onChange={(event) => setColor(event.target.value)} /></label>
      </div></fieldset>
      <fieldset><legend>Biểu tượng</legend><div className="choice-grid">
        {Object.entries(categoryIcons).map(([key, Icon]) => <button key={key} type="button" className="icon-button icon-choice" title={iconNames[key as keyof typeof categoryIcons]} aria-label={iconNames[key as keyof typeof categoryIcons]} aria-pressed={key === icon} onClick={() => setIcon(key)}><Icon size={19} /></button>)}
      </div></fieldset>
      <div className="modal-actions"><button className="button secondary" type="button" onClick={onClose}>Hủy</button><button className="button primary">Lưu danh mục</button></div>
    </form>
  </Modal>
}

export function Categories() {
  const { data, commit, notify } = useApp()
  const [editor, setEditor] = useState<{ category?: Category } | null>(null)
  const [deleting, setDeleting] = useState<Category>()
  return <>
    <PageIntro title="Danh mục" description="Sắp xếp các khoản thu chi theo nhóm phù hợp với bạn."
      action={<button className="button primary" onClick={() => setEditor({})}><Plus size={18} /> Thêm danh mục</button>} />
    <div className="two-column">
      {(['expense', 'income'] as const).map((type) => {
        const categories = data.categories.filter((item) => item.type === type)
        return <section className="panel" key={type}><div className="panel-heading"><div><h2>{typeLabels[type]}</h2><p>{categories.length} danh mục</p></div></div>
          {categories.length ? <ul className="record-list">{categories.map((category) => <li key={category.id}>
            <div className="transaction-name"><CategoryIcon category={category} /><strong>{category.name}</strong></div>
            <div className="row-actions"><button className="icon-button" aria-label={'Sửa ' + category.name} onClick={() => setEditor({ category })}><Pencil size={16} /></button>
              <button className="icon-button delete-icon" aria-label={'Xóa ' + category.name} onClick={() => categoryInUse(data, category.id) ? notify('Hãy xử lý giao dịch hoặc ngân sách liên quan trước khi xóa danh mục.', true) : setDeleting(category)}><Trash2 size={16} /></button></div>
          </li>)}</ul> : <Empty title="Chưa có danh mục" />}
        </section>
      })}
    </div>
    {editor && <CategoryForm category={editor.category} onClose={() => setEditor(null)} />}
    {deleting && <Confirm title="Xóa danh mục?" description={deleting.name + ' sẽ bị xóa khỏi danh sách danh mục.'} onClose={() => setDeleting(undefined)}
      onConfirm={() => { if (commit((current) => deleteCategory(current, deleting.id), 'Đã xóa danh mục.')) setDeleting(undefined) }} />}
  </>
}
