import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Empty } from './UI'
import { money, percent } from '../utils/finance'
import type { expenseBreakdown, monthlySeries } from '../utils/finance'

const compact = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 })
const chartTooltip = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--text)' },
  itemStyle: { color: 'var(--text)' },
}

export function CashflowChart({ series, subtitle }: { series: ReturnType<typeof monthlySeries>; subtitle: string }) {
  const anyData = series.some((item) => item.income || item.expense)
  return <section className="panel chart-panel"><div className="panel-heading"><div><h2>Dòng tiền</h2><p>{subtitle}</p></div></div>
    <div className="chart-key"><span><i className="dot" style={{ background: '#087e61' }} />Thu nhập</span><span><i className="dot" style={{ background: '#f0948c' }} />Chi tiêu</span></div>
    {anyData ? <div className="chart-box" aria-label="Biểu đồ cột thu nhập và chi tiêu">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} barGap={5} margin={{ top: 12, right: 4, left: 0, bottom: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
          <XAxis dataKey="month" tickFormatter={(month: string) => 'T' + Number(month.slice(5))} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
          <YAxis width={49} tickFormatter={(value: number) => compact.format(value)} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
          <Tooltip {...chartTooltip} labelFormatter={(value) => 'Tháng ' + String(value).slice(5) + '/' + String(value).slice(0, 4)}
            formatter={(_value, _name, item) => {
              const row = item.payload as (typeof series)[number]
              return money(item.dataKey === 'income' ? row.incomeAmount : row.expenseAmount)
            }} cursor={{ fill: 'var(--line)', opacity: 0.5 }} />
          <Bar name="Thu nhập" dataKey="income" fill="#087e61" radius={[4, 4, 0, 0]} maxBarSize={30} />
          <Bar name="Chi tiêu" dataKey="expense" fill="#f0948c" radius={[4, 4, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div> : <div className="chart-empty"><Empty title="Chưa có dòng tiền" description="Biểu đồ sẽ xuất hiện khi có giao dịch trong kỳ." /></div>}
  </section>
}

export function ExpenseChart({ groups, subtitle }: { groups: ReturnType<typeof expenseBreakdown>; subtitle: string }) {
  const total = groups.reduce((sum, group) => sum + group.amount, 0n)
  return <section className="panel chart-panel"><div className="panel-heading"><div><h2>Cơ cấu chi tiêu</h2><p>{subtitle}</p></div></div>
    {groups.length ? <>
      <div className="donut-box" aria-label="Biểu đồ tròn chi tiêu theo danh mục">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer><Pie data={groups} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="91%" paddingAngle={groups.length > 1 ? 2 : 0} stroke="none">
            {groups.map((group) => <Cell key={group.id} fill={group.color} />)}
          </Pie><Tooltip {...chartTooltip} formatter={(_value, _name, item) => money((item.payload as (typeof groups)[number]).amount)} /></PieChart>
        </ResponsiveContainer>
        <div className="donut-label"><span>Tổng chi</span><strong>{money(total)}</strong></div>
      </div>
      <ul className="expense-legend">{groups.map((group) => <li key={group.id}><span><i className="dot" style={{ background: group.color }} />{group.name}</span><strong title={money(group.amount)}>{percent(group.value / Number(total) * 100)}</strong></li>)}</ul>
    </> : <div className="chart-empty"><Empty title="Chưa có khoản chi" description="Các danh mục chi tiêu sẽ xuất hiện tại đây." /></div>}
  </section>
}
