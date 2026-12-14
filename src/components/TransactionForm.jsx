import { useState } from 'react'
import { CATEGORIES } from '../constants'
import { todayISO } from '../utils'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 ' +
  'placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 focus:outline-none'

const labelClass = 'mb-2 block text-xs font-medium tracking-wide text-slate-500'

export default function TransactionForm({ onAdd }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES.expense[0])
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayISO())
  const [error, setError] = useState('')

  const switchType = (nextType) => {
    setType(nextType)
    setCategory(CATEGORIES[nextType][0])
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const parsed = Number.parseFloat(amount)

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('请输入大于 0 的金额')
      return
    }

    onAdd({
      id: crypto.randomUUID(),
      type,
      amount: Math.round(parsed * 100) / 100,
      category,
      note: note.trim(),
      date: date || todayISO(),
      createdAt: Date.now(),
    })

    setAmount('')
    setNote('')
    setError('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <h2 className="text-sm font-semibold text-slate-900">记一笔</h2>
      <p className="mt-1 text-xs text-slate-400">数据仅保存在这台设备的浏览器中</p>

      <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
        {[
          { value: 'expense', text: '支出' },
          { value: 'income', text: '收入' },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => switchType(item.value)}
            className={`rounded-full py-1.5 text-sm font-medium transition ${
              type === item.value
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {item.text}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <label htmlFor="amount" className={labelClass}>
          金额
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-medium text-slate-400">
            ¥
          </span>
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setError('')
            }}
            placeholder="0.00"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-2xl font-semibold tracking-tight text-slate-900 placeholder:font-normal placeholder:text-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5">
        <span className={labelClass}>分类</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES[type].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                category === item
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="note" className={labelClass}>
          备注 <span className="font-normal text-slate-300">（选填）</span>
        </label>
        <input
          id="note"
          type="text"
          maxLength={40}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="例如：午饭、地铁通勤"
          className={inputClass}
        />
      </div>

      <div className="mt-4">
        <label htmlFor="date" className={labelClass}>
          日期
        </label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className={inputClass}
        />
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button
        type="submit"
        className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.99]"
      >
        添加{type === 'expense' ? '支出' : '收入'}
      </button>
    </form>
  )
}
