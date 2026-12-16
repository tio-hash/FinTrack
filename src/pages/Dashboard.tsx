import { useState } from 'react'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarDays, PiggyBank, Plus, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BudgetProgress } from '../components/BudgetProgress'
import { CashflowChart, ExpenseChart } from '../components/FinanceCharts'
import { TransactionTable } from '../components/TransactionTable'
import { Empty, PageIntro } from '../components/UI'
import { useApp } from '../context/AppContext'
import { budgetUsage, currentMonth, expenseBreakdown, inPeriod, money, monthLabel, monthlySeries, newestFirst, recentMonths, totals } from '../utils/finance'

export function Dashboard() {
  const { data, openTransaction } = useApp()
  const [month, setMonth] = useState(currentMonth)
  const period = inPeriod(data.transactions, month)
  const periodTotals = totals(period)
  const balance = totals(data.transactions).balance
  const budgets = data.budgets.filter((budget) => budget.month === month)
  const available = budgets.reduce((sum, budget) => sum + budgetUsage(budget, data.transactions).remaining, 0n)
  const recent = [...data.transactions].sort(newestFirst).slice(0, 5)
  const label = monthLabel(month)

  const cards = [
    { title: 'Tổng số dư', amount: balance, icon: Wallet, note: 'Tất cả thời gian', style: 'balance' },
    { title: 'Thu nhập trong tháng', amount: periodTotals.income, icon: ArrowDownLeft, note: label, style: 'income' },
    { title: 'Chi tiêu trong tháng', amount: periodTotals.expense, icon: ArrowUpRight, note: label, style: 'expense' },
    { title: 'Ngân sách còn lại', amount: available, icon: PiggyBank, note: budgets.length ? budgets.length + ' danh mục có hạn mức' : 'Chưa thiết lập hạn mức', style: 'budget' },
  ]

  return <>
    <PageIntro title="Tổng quan tài chính" description="Theo dõi số dư, dòng tiền và ngân sách của bạn."
      action={<label className="month-control"><CalendarDays size={17} /><span className="sr-only">Tháng tổng quan</span><input type="month" value={month} onChange={(event) => { if (event.target.value) setMonth(event.target.value) }} /></label>} />
    <div className="stat-grid">{cards.map(({ title, amount, icon: Icon, note, style }) => <section className={'stat-card ' + style} key={title}>
      <div className="stat-heading"><span>{title}</span><span className="stat-icon"><Icon size={19} /></span></div>
      <strong className={style === 'budget' && amount < 0 ? 'negative' : ''}>{money(amount)}</strong><small>{note}</small>
    </section>)}</div>
    <div className="dashboard-columns">
      <CashflowChart series={monthlySeries(data.transactions, recentMonths(month, 6))} subtitle={'6 tháng đến ' + label.toLowerCase()} />
      <ExpenseChart groups={expenseBreakdown(period, data.categories)} subtitle={label} />
    </div>
    <div className="dashboard-columns lower-columns">
      <section className="panel"><div className="panel-heading"><div><h2>Giao dịch gần đây</h2><p>Các khoản thu chi mới nhất</p></div>
        <Link className="text-link" to="/giao-dich">Xem tất cả <ArrowRight size={16} /></Link></div>
        {recent.length ? <TransactionTable transactions={recent} categories={data.categories} />
          : <Empty title="Chưa có giao dịch" description="Thêm khoản thu hoặc chi đầu tiên để bắt đầu."
            action={<button className="button secondary" onClick={() => openTransaction()}><Plus size={17} /> Thêm giao dịch</button>} />}
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>Tình trạng ngân sách</h2><p>{label}</p></div><Link className="text-link" to="/ngan-sach">Quản lý <ArrowRight size={16} /></Link></div>
        {budgets.length ? <div className="budget-list">{budgets.map((budget) => <BudgetProgress key={budget.id} budget={budget} category={data.categories.find((category) => category.id === budget.categoryId)} transactions={data.transactions} />)}</div>
          : <Empty title="Chưa có ngân sách" description="Đặt hạn mức để theo dõi chi tiêu."
            action={<Link className="button secondary" to="/ngan-sach">Thiết lập ngân sách</Link>} />}
      </section>
    </div>
  </>
}
