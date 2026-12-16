import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { Inbox, X } from 'lucide-react'
import { categoryIcons } from '../constants/categories'
import type { Category } from '../types'

export function PageIntro({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="page-intro"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function Empty({ title = 'Chưa có dữ liệu', description, action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="empty"><span className="empty-icon"><Inbox size={22} /></span><strong>{title}</strong>{description && <p>{description}</p>}{action}</div>
}

export function CategoryIcon({ category, size = 18 }: { category?: Category; size?: number }) {
  const Icon = categoryIcons[category?.icon as keyof typeof categoryIcons] ?? categoryIcons.Wallet
  const color = category?.color ?? '#5f7695'
  return <span className="category-icon" style={{ color, backgroundColor: color + '20' }}><Icon size={size} /></span>
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="modal-heading"><h2 id={titleId}>{title}</h2><button className="icon-button" type="button" aria-label="Đóng" onClick={onClose}><X size={20} /></button></div>
    {children}
  </dialog>
}

export function Confirm({ title, description, label = 'Xóa', danger = true, onClose, onConfirm }: {
  title: string; description: string; label?: string; danger?: boolean; onClose: () => void; onConfirm: () => void
}) {
  return <Modal title={title} onClose={onClose}>
    <p className="muted">{description}</p>
    <div className="modal-actions"><button className="button secondary" autoFocus onClick={onClose}>Hủy</button>
      <button className={'button ' + (danger ? 'danger' : 'primary')} onClick={onConfirm}>{label}</button></div>
  </Modal>
}
