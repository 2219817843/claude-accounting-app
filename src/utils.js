const currencyFormatter = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
})

const monthDayFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
})

export function formatMoney(value) {
  return currencyFormatter.format(value)
}

export function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export function formatDateLabel(iso) {
  if (!iso) return ''
  const target = new Date(`${iso}T00:00:00`)
  const today = new Date()
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const diffDays = Math.round((startOfToday - target) / 86400000)

  if (diffDays === 0) return '今天'
  if (diffDays === 1) return '昨天'
  return monthDayFormatter.format(target)
}
