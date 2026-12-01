export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatNumber(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('th-TH', {
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDateThai(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    }).format(d)
  } catch {
    return dateStr
  }
}

export function getTodayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60000)
  return local.toISOString().split('T')[0]
}
