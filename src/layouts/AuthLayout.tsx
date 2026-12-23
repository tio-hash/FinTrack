import { useState } from 'react'
import type { ReactNode } from 'react'
import { ChartNoAxesCombined, Moon, Sun, Wallet, Wifi } from 'lucide-react'

export function AuthLayout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  return <main className="auth-shell" data-theme={dark ? 'dark' : 'light'}>
    <section className="auth-intro">
      <div className="brand"><span><Wallet size={23} /></span><strong>FinTrack</strong></div>
      <div className="auth-art" aria-hidden="true">
        <div className="back-card"><Wifi size={25} /></div>
        <div className="front-card"><Wallet size={32} /><div className="card-bars"><i /><i /><i /><i /><i /><i /></div></div>
        <span><ChartNoAxesCombined size={30} /></span>
      </div>
      <div className="auth-copy"><h2>Tài chính cá nhân,<br />trong tầm tay.</h2>
        <p>Theo dõi dòng tiền, quản lý ngân sách và nhìn lại thói quen chi tiêu mỗi tháng.</p></div>
    </section>
    <section className="auth-content">
      <button className="icon-button theme-toggle" aria-label={dark ? 'Giao diện sáng' : 'Giao diện tối'} onClick={() => setDark(!dark)}>
        {dark ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <div className="auth-box">{children}</div>
    </section>
  </main>
}
