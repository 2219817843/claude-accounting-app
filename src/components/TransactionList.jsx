import { useMemo, useState } from 'react'
import { TYPE_LABELS } from '../constants'
import { formatDateLabel, formatMoney } from '../utils'

const FILTERS = [
  { value: 'all', label: '全部' },
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
]

const cardClass =
  'rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]'

export default function TransactionList({ transactions, onRemove, onClear }) {
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => {
    const list =
      filter === 'all'
        ? transactions
        : transactions.filter((item) => item.type === filter)

    return [...list].sort((a, b) => {
      if (a.date === b.date) return b.createdAt - a.createdAt
      return a.date < b.date ? 1 : -1
    })
  }, [transactions, filter])

  const visibleTotal = useMemo(
    () =>
      visible.reduce(
        (sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount),
        0,
      ),
    [visible],
  )

  return (
    <section className={cardClass}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">账单明细</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {visible.length} 笔 · 合计 {formatMoney(visibleTotal)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-full bg-slate-100 p-1">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  filter === item.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {transactions.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-slate-400 transition hover:bg-slate-50 hover:text-rose-500"
            >
              清空
            </button>
          )}
        </div>
      </header>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="grid size-12 place-items-center rounded-2xl bg-slate-50 text-slate-300">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-6"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 6.75h7.5M8.25 12h7.5m-7.5 5.25h3.75M6 3.75h12A2.25 2.25 0 0 1 20.25 6v12A2.25 2.25 0 0 1 18 20.25H6A2.25 2.25 0 0 1 3.75 18V6A2.25 2.25 0 0 1 6 3.75Z"
              />
            </svg>
          </div>
          <p className="mt-4 text-sm font-medium text-slate-700">还没有记录</p>
          <p className="mt-1 text-xs text-slate-400">
            {filter === 'all'
              ? '在左侧表单添加你的第一笔账单'
              : `当前筛选下没有${TYPE_LABELS[filter]}记录`}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {visible.map((item) => {
            const isIncome = item.type === 'income'
            return (
              <li
                key={item.id}
                className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
              >
                <div
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-medium ${
                    isIncome
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.category.slice(0, 1)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {item.category}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {item.note || '无备注'} · {formatDateLabel(item.date)}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-sm font-semibold tabular-nums ${
                    isIncome ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {isIncome ? '+' : '−'}
                  {formatMoney(item.amount).replace('¥', '¥ ')}
                </span>

                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`删除 ${item.category} 记录`}
                  className="ml-1 grid size-7 shrink-0 place-items-center rounded-full text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
