import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, ChartNoAxesCombined, CircleHelp, LayoutDashboard, Menu, Moon, Plus, Settings, Sun, Tags, Wallet, X } from 'lucide-react'
import { UserRound } from 'lucide-react'
import { AccountMenu } from '../components/AccountMenu'
import { NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const navigation = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/giao-dich', label: 'Giao dịch', icon: ArrowLeftRight },
  { to: '/thu-nhap', label: 'Thu nhập', icon: ArrowDownLeft },
  { to: '/chi-tieu', label: 'Chi tiêu', icon: ArrowUpRight },
  { to: '/danh-muc', label: 'Danh mục', icon: Tags },
  { to: '/ngan-sach', label: 'Ngân sách', icon: Wallet },
  { to: '/bao-cao', label: 'Báo cáo', icon: ChartNoAxesCombined },
  { to: '/cai-dat', label: 'Cài đặt', icon: Settings },
  { to: '/tai-khoan', label: 'Tài khoản', icon: UserRound },
]

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return <nav aria-label="Điều hướng chính" className="navigation">
    <p>QUẢN LÝ TÀI CHÍNH</p>
    {navigation.map(({ to, label, icon: Icon }, index) => <NavLink end={to === '/'} className={index === 7 ? 'nav-settings' : ''} key={to} to={to} onClick={onNavigate}><Icon size={18} />{label}</NavLink>)}
  </nav>
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, storageError, commit, openTransaction } = useApp()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const mobileMenu = useRef<HTMLDialogElement>(null)
  const title = navigation.find((item) => item.to === pathname.replace(/\/$/, '') || (item.to === '/' && pathname === '/'))?.label ?? 'FinTrack'
  const dark = data.settings.theme === 'dark'

  useEffect(() => {
    const dialog = mobileMenu.current
    if (menu) dialog?.showModal()
    else dialog?.close()
  }, [menu])

  const brand = <div className="brand"><span><Wallet size={22} strokeWidth={2.3} /></span><strong>FinTrack</strong></div>
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Chuyển đến nội dung</a>
    <aside className="sidebar">{brand}<Navigation />
      <div className="sidebar-footer"><div className="help-icon"><CircleHelp size={17} /></div><div><strong>Dữ liệu cá nhân</strong><small>Lưu trên thiết bị này</small></div></div>
    </aside>
    <dialog className="mobile-menu" ref={mobileMenu} aria-label="Điều hướng" onCancel={() => setMenu(false)}>
      <div className="mobile-menu-heading">{brand}<button className="icon-button" aria-label="Đóng menu" onClick={() => setMenu(false)}><X size={20} /></button></div>
      <Navigation onNavigate={() => setMenu(false)} />
    </dialog>
    <div className="workspace">
      <header className="topbar"><div className="topbar-title"><button className="icon-button menu-toggle" aria-label="Mở menu" onClick={() => setMenu(true)}><Menu size={22} /></button><span>{title}</span></div>
        <div className="topbar-actions"><button className="icon-button theme-toggle" aria-label={dark ? 'Giao diện sáng' : 'Giao diện tối'} onClick={() => commit((current) => ({ ...current, settings: { theme: dark ? 'light' : 'dark' } }), 'Đã đổi giao diện.')} title={dark ? 'Giao diện sáng' : 'Giao diện tối'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          <button className="button primary quick-add" aria-label="Thêm giao dịch" onClick={() => openTransaction()}><Plus size={19} /><span>Thêm giao dịch</span></button>
          <AccountMenu /></div>
      </header>
      <main id="main-content" tabIndex={-1} className="main-content">{storageError && <p className="storage-warning" role="alert">{storageError}</p>}{children}</main>
    </div>
  </div>
}
