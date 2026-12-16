import { useState } from 'react'
import { CashflowChart, ExpenseChart } from '../components/FinanceCharts'
import { PageIntro } from '../components/UI'
import { useApp } from '../context/AppContext'
import { currentMonth, expenseBreakdown, inPeriod, money, monthLabel, monthlySeries, percent, recentMonths, totals } from '../utils/finance'

export function Reports() {
  const { data } = useApp()
  const [mode, setMode] = useState<'month' | 'year'>('month')
  const [month, setMonth] = useState(currentMonth)
  const [year, setYear] = useState(currentMonth().slice(0, 4))
  const period = mode === 'month' ? month : year
  const transactions = inPeriod(data.transactions, period)
  const summary = totals(transactions)
  const groups = expenseBreakdown(transactions, data.categories)
  const label = mode === 'month' ? monthLabel(month) : 'Năm ' + year
  const months = mode === 'month' ? [month] : recentMonths(year + '-12', 12)
  const years = [...new Set([year, currentMonth().slice(0, 4), ...data.transactions.map((item) => item.date.slice(0, 4))])].sort().reverse()

  return <>
    <PageIntro title="Báo cáo" description="So sánh thu nhập, chi tiêu và tỷ lệ tiết kiệm theo kỳ." />
    <div className="period-controls">
      <div className="segmented" role="group" aria-label="Kỳ báo cáo"><button aria-pressed={mode === 'month'} onClick={() => setMode('month')}>Theo tháng</button><button aria-pressed={mode === 'year'} onClick={() => setMode('year')}>Theo năm</button></div>
      {mode === 'month' ? <label>Tháng báo cáo<input type="month" value={month} onChange={(event) => { if (event.target.value) setMonth(event.target.value) }} /></label>
        : <label>Năm báo cáo<select value={year} onChange={(event) => setYear(event.target.value)}>{years.map((item) => <option key={item}>{item}</option>)}</select></label>}
    </div>
    <div className="transaction-totals panel">
      <div><span>Thu nhập</span><strong className="positive">{money(summary.income)}</strong></div>
      <div><span>Chi tiêu</span><strong className="negative">{money(summary.expense)}</strong></div>
      <div><span>Số dư trong kỳ</span><strong>{money(summary.balance)}</strong></div>
      <div><span>Tỷ lệ tiết kiệm</span><strong>{summary.savingsRate === null ? '—' : percent(summary.savingsRate)}</strong>{summary.savingsRate === null && <small>Chưa có thu nhập trong kỳ</small>}</div>
    </div>
    <div className="dashboard-columns"><CashflowChart series={monthlySeries(transactions, months)} subtitle={label} /><ExpenseChart groups={groups} subtitle={label} /></div>
    <section className="panel report-highlight"><div><h2>Danh mục chi nhiều nhất</h2><p>{groups[0]?.name ?? 'Chưa có chi tiêu trong kỳ'}</p></div>{groups[0] && <strong>{money(groups[0].amount)}</strong>}</section>
  </>
}
