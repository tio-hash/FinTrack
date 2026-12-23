import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Database, Download, FlaskConical, Moon, Sun, Trash2, Upload } from 'lucide-react'
import { Confirm, PageIntro } from '../components/UI'
import { useApp } from '../context/AppContext'
import { addSampleData } from '../services/records'
import { emptyData, parseBackup } from '../services/storage'
import type { AppData } from '../types'
import { localDate } from '../utils/finance'

export function SettingsPage() {
  const { data, commit, notify, storageError } = useApp()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<{ name: string; data: AppData }>()
  const [reading, setReading] = useState(false)
  const [reset, setReset] = useState(false)
  const [sample, setSample] = useState(false)
  const dark = data.settings.theme === 'dark'

  function exportBackup() {
    const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'fintrack-' + localDate() + '.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Đã tạo tệp sao lưu JSON.')
  }

  async function readBackup(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setReading(true)
    try {
      setPendingImport({ name: file.name, data: parseBackup(await file.text()) })
    } catch {
      notify('Tệp JSON không hợp lệ hoặc chứa dữ liệu FinTrack không nhất quán.', true)
    } finally {
      setReading(false)
    }
  }

  return <>
    <PageIntro title="Cài đặt" description="Các thao tác chỉ áp dụng cho dữ liệu của tài khoản hiện tại trên trình duyệt này." />
    <div className="settings-stack">
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Giao diện</h2><p>Chọn chế độ hiển thị.</p></div></div>
        <div className="theme-options"><button className="button secondary" aria-pressed={!dark} onClick={() => commit((current) => ({ ...current, settings: { theme: 'light' } }), 'Đã bật giao diện sáng.')}><Sun size={18} /> Sáng</button>
          <button className="button secondary" aria-pressed={dark} onClick={() => commit((current) => ({ ...current, settings: { theme: 'dark' } }), 'Đã bật giao diện tối.')}><Moon size={18} /> Tối</button></div>
      </section>
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Sao lưu và khôi phục</h2><p>Để chuyển từ V1.0, hãy nhập tệp JSON của bạn đã xuất từ phiên bản cũ. Trên thiết bị dùng chung, kiểm tra kỹ tài khoản và chủ sở hữu tệp.</p></div></div>
        <div className="setting-row"><div className="transaction-name"><span className="empty-icon"><Database size={19} /></span><div><strong>Xuất dữ liệu</strong><small>Tải giao dịch, danh mục, ngân sách và cài đặt.</small></div></div>
          <button className="button secondary" disabled={Boolean(storageError)} onClick={exportBackup}><Download size={17} /> Xuất JSON</button></div>
        <div className="setting-row"><div className="transaction-name"><span className="empty-icon"><Upload size={19} /></span><div><strong>Nhập bản sao lưu</strong><small>Kiểm tra tệp và xác nhận trước khi thay thế dữ liệu.</small></div></div>
          <input ref={fileInput} className="sr-only" type="file" accept=".json,application/json" tabIndex={-1} aria-label="Tệp sao lưu JSON" onChange={readBackup} />
          <button className="button secondary" disabled={reading} onClick={() => fileInput.current?.click()}><Upload size={17} />{reading ? 'Đang đọc tệp' : 'Nhập JSON'}</button></div>
      </section>
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Quản lý dữ liệu</h2></div></div>
        <div className="setting-row"><div className="transaction-name"><span className="empty-icon"><FlaskConical size={19} /></span><div><strong>Dữ liệu mẫu</strong><small>Thêm giao dịch mẫu trong sáu tháng và một số ngân sách.</small></div></div>
          <button className="button secondary" onClick={() => setSample(true)}><FlaskConical size={17} /> Tạo dữ liệu mẫu</button></div>
        <div className="setting-row"><div className="transaction-name"><span className="empty-icon warning-icon"><Trash2 size={19} /></span><div><strong>Xóa toàn bộ dữ liệu</strong><small>Khôi phục danh mục và cài đặt mặc định.</small></div></div>
          <button className="button danger-outline" onClick={() => setReset(true)}><Trash2 size={17} /> Xóa dữ liệu</button></div>
      </section>
    </div>
    {pendingImport && <Confirm title="Thay thế dữ liệu hiện tại?" description={'Tệp ' + pendingImport.name + ' có ' + pendingImport.data.transactions.length + ' giao dịch. Dữ liệu trong tệp sẽ thay thế toàn bộ dữ liệu hiện tại.'} label="Nhập và thay thế" onClose={() => setPendingImport(undefined)}
      onConfirm={() => { if (commit(() => pendingImport.data, 'Đã nhập bản sao lưu.', true)) setPendingImport(undefined) }} />}
    {reset && <Confirm title="Xóa toàn bộ dữ liệu?" description="Mọi giao dịch, ngân sách và danh mục tùy chỉnh sẽ bị xóa. Danh mục và giao diện mặc định sẽ được khôi phục." label="Xóa toàn bộ" onClose={() => setReset(false)}
      onConfirm={() => { if (commit(emptyData, 'Đã đặt lại dữ liệu.', true)) setReset(false) }} />}
    {sample && <Confirm title="Thêm dữ liệu mẫu?" description="Dữ liệu mẫu sẽ được thêm vào dữ liệu hiện có. Giao dịch mẫu được đánh dấu trong phần ghi chú." label="Thêm dữ liệu mẫu" danger={false} onClose={() => setSample(false)}
      onConfirm={() => { if (commit(addSampleData, 'Đã thêm dữ liệu mẫu.')) setSample(false) }} />}
  </>
}
