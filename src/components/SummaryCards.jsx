import { formatMoney } from '../utils'

export default function SummaryCards({ income, expense, count }) {
  const balance = income - expense

  return (
    <section className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="text-xs font-medium tracking-wide text-slate-400">总收入</p>
        <p className="mt-2 text-xl font-semibold tracking-tight text-emerald-600">
          {formatMoney(income)}
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="text-xs font-medium tracking-wide text-slate-400">总支出</p>
        <p className="mt-2 text-xl font-semibold tracking-tight text-rose-500">
          {formatMoney(expense)}
        </p>
      </div>

      <div className="rounded-3xl bg-slate-900 p-5 text-white shadow-[0_1px_2px_rgba(15,23,42,0.12)]">
        <p className="text-xs font-medium tracking-wide text-slate-400">结余</p>
        <p className="mt-2 text-xl font-semibold tracking-tight">
          {formatMoney(balance)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">共 {count} 笔记录</p>
      </div>
    </section>
  )
}
