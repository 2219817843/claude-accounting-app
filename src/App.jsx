import { useMemo } from 'react'
import SummaryCards from './components/SummaryCards'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import { STORAGE_KEY } from './constants'
import { useLocalStorage } from './hooks/useLocalStorage'

export default function App() {
  const [transactions, setTransactions] = useLocalStorage(STORAGE_KEY, [])

  const stats = useMemo(
    () =>
      transactions.reduce(
        (acc, item) => {
          if (item.type === 'income') acc.income += item.amount
          else acc.expense += item.amount
          return acc
        },
        { income: 0, expense: 0 },
      ),
    [transactions],
  )

  const addTransaction = (transaction) => {
    setTransactions((prev) => [transaction, ...prev])
  }

  const removeTransaction = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id))
  }

  const clearAll = () => {
    if (window.confirm('确定清空全部账单吗？此操作不可撤销。')) {
      setTransactions([])
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            LocalStorage 本地存储
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            记账本
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            记录每一笔收支，随时看清自己的钱花在哪里。
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[360px_1fr] lg:items-start">
          <div className="lg:sticky lg:top-8">
            <TransactionForm onAdd={addTransaction} />
          </div>

          <div className="space-y-5">
            <SummaryCards
              income={stats.income}
              expense={stats.expense}
              count={transactions.length}
            />
            <TransactionList
              transactions={transactions}
              onRemove={removeTransaction}
              onClear={clearAll}
            />
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-slate-400">
          纯前端应用 · 数据保存在浏览器 LocalStorage，清除浏览器数据会同时清空账单
        </footer>
      </div>
    </div>
  )
}
