import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { Link, Route, Routes } from 'react-router-dom'
import { TransactionForm } from './components/TransactionForm'
import { Empty } from './components/UI'
import { AppContext } from './context/AppContext'
import { Layout } from './layouts/Layout'
import { Budgets } from './pages/Budgets'
import { Categories } from './pages/Categories'
import { Dashboard } from './pages/Dashboard'
import { Reports } from './pages/Reports'
import { SettingsPage } from './pages/Settings'
import { Transactions } from './pages/Transactions'
import { Profile } from './pages/Profile'
import { isVerifiedSession } from './services/authService'
import { loadData, saveData, storageKey } from './services/storage'
import type { AppData, Transaction, TransactionType } from './types'

export default function FinanceApp({ uid }: { uid: string }) {
  const [snapshot, setSnapshot] = useState(() => loadData(uid))
  const latest = useRef<typeof snapshot | null>(snapshot)
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(null)
  const [editor, setEditor] = useState<{ type?: TransactionType; transaction?: Transaction } | null>(null)
  const { data, error: storageError } = snapshot

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = data.settings.theme
    return () => { delete document.documentElement.dataset.theme }
  }, [data.settings.theme])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), toast.error ? 7500 : 3800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useLayoutEffect(() => {
    function readCurrent() {
      if (!isVerifiedSession(uid)) return
      latest.current = loadData(uid)
      setSnapshot(latest.current)
    }
    function syncTabs(event: StorageEvent) {
      if (event.key !== storageKey(uid) && event.key !== null) return
      readCurrent()
    }
    if (!latest.current) readCurrent()
    window.addEventListener('storage', syncTabs)
    return () => {
      latest.current = null
      window.removeEventListener('storage', syncTabs)
    }
  }, [uid])

  function notify(message: string, error = false) {
    setToast({ message, error })
  }

  function commit(update: (current: AppData) => AppData, message: string, replace = false) {
    if (!latest.current || !isVerifiedSession(uid)) return false
    const stored = loadData(uid)
    if (stored.raw !== latest.current.raw || stored.error !== latest.current.error) {
      latest.current = stored
      setSnapshot(stored)
      notify('Dữ liệu vừa thay đổi ở tab khác. Hãy kiểm tra lại trước khi lưu.', true)
      return false
    }
    if (latest.current.error && !replace) {
      notify('Hãy nhập bản sao lưu hoặc đặt lại dữ liệu trong Cài đặt để tiếp tục.', true)
      return false
    }
    let next: AppData
    try {
      next = update(latest.current.data)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Không thể cập nhật dữ liệu.', true)
      return false
    }
    let raw: string
    try {
      raw = saveData(uid, next)
    } catch {
      notify('Không thể ghi vào LocalStorage. Hãy kiểm tra quyền lưu trữ hoặc dung lượng trình duyệt.', true)
      return false
    }
    latest.current = { data: next, error: '', raw }
    setSnapshot(latest.current)
    notify(message)
    return true
  }

  return <AppContext.Provider value={{ data, storageError, commit, notify, openTransaction: (type, transaction) => setEditor({ type, transaction }) }}>
    <Layout><Routes>
      <Route index element={<Dashboard />} />
      <Route path="giao-dich" element={<Transactions key="all" />} />
      <Route path="thu-nhap" element={<Transactions key="income" type="income" />} />
      <Route path="chi-tieu" element={<Transactions key="expense" type="expense" />} />
      <Route path="danh-muc" element={<Categories />} />
      <Route path="ngan-sach" element={<Budgets />} />
      <Route path="bao-cao" element={<Reports />} />
      <Route path="cai-dat" element={<SettingsPage />} />
      <Route path="tai-khoan" element={<Profile />} />
      <Route path="*" element={<Empty title="Không tìm thấy trang" action={<Link className="button primary" to="/">Về tổng quan</Link>} />} />
    </Routes></Layout>
    {editor && <TransactionForm {...editor} onClose={() => setEditor(null)} />}
    {toast && <div className={'toast ' + (toast.error ? 'toast-error' : '')} role={toast.error ? 'alert' : 'status'} popover="manual"
      ref={(element) => { if (element && !element.matches(':popover-open')) element.showPopover?.() }}>
      {toast.error ? <CircleAlert size={20} /> : <CheckCircle2 size={20} />}<span>{toast.message}</span>
      <button className="icon-button" aria-label="Đóng thông báo" onClick={() => setToast(null)}><X size={17} /></button>
    </div>}
  </AppContext.Provider>
}
