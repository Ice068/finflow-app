import { useState, useEffect, useMemo, useCallback } from 'react'
import { EXPENSE_CATEGORIES } from '../data/categories'
import { getTodayISO } from '../utils/format'

const EMPTY_DATA = {
  initialBalance: 0,
  extraIncomes: [],
  expenses: [],
  wishlist: [],
  geminiApiKey: '',
}

async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`API ${res.status}`)
  }
  return res.json()
}

export function useFinanceStore() {
  const [data, setData] = useState(EMPTY_DATA)
  const [dbStatus, setDbStatus] = useState('loading') // 'loading' | 'sqlite' | 'error'

  const fetchState = useCallback(async () => {
    try {
      const next = await apiRequest('/api/state')
      setData(next)
      setDbStatus('sqlite')
    } catch (err) {
      console.error('Failed to load SQLite state:', err)
      setDbStatus('error')
    }
  }, [])

  useEffect(() => {
    fetchState()
  }, [fetchState])

  const mutate = useCallback(async (path, method, body) => {
    try {
      const next = await apiRequest(path, {
        method,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      })
      setData(next)
      setDbStatus('sqlite')
    } catch (err) {
      console.error('SQLite mutation error:', err)
      setDbStatus('error')
    }
  }, [])

  const setInitialBalance = (amount) => {
    const val = Math.max(0, Number(amount) || 0)
    setData((prev) => ({ ...prev, initialBalance: val }))
    mutate('/api/settings/initial-balance', 'PUT', { amount: val })
  }

  const addExtraIncome = ({ title, amount, date }) => {
    const num = Number(amount)
    if (!title.trim() || isNaN(num) || num <= 0) return
    mutate('/api/incomes', 'POST', {
      title: title.trim(),
      amount: num,
      date: date || getTodayISO(),
    })
  }

  const deleteExtraIncome = (id) => {
    setData((prev) => ({
      ...prev,
      extraIncomes: prev.extraIncomes.filter((i) => i.id !== id),
    }))
    mutate(`/api/incomes/${encodeURIComponent(id)}`, 'DELETE')
  }

  const addExpense = ({ title, amount, category, date, note }) => {
    const num = Number(amount)
    if (!title.trim() || isNaN(num) || num <= 0) return
    mutate('/api/expenses', 'POST', {
      title: title.trim(),
      amount: num,
      category: category || 'other',
      date: date || getTodayISO(),
      note: (note || '').trim(),
    })
  }

  const deleteExpense = (id) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }))
    mutate(`/api/expenses/${encodeURIComponent(id)}`, 'DELETE')
  }

  const addWishlistItem = ({ title, targetPrice, savedAmount, priority, note }) => {
    const price = Number(targetPrice)
    const saved = Math.max(0, Number(savedAmount) || 0)
    if (!title.trim() || isNaN(price) || price <= 0) return
    mutate('/api/wishlist', 'POST', {
      title: title.trim(),
      targetPrice: price,
      savedAmount: Math.min(saved, price),
      priority: priority || 'medium',
      note: (note || '').trim(),
    })
  }

  const addSavingsToWishlist = (id, delta) => {
    const num = Number(delta)
    if (isNaN(num) || num === 0) return
    setData((prev) => ({
      ...prev,
      wishlist: prev.wishlist.map((item) => {
        if (item.id !== id) return item
        const next = Math.max(0, Math.min(item.targetPrice, item.savedAmount + num))
        return { ...item, savedAmount: next }
      }),
    }))
    mutate(`/api/wishlist/${encodeURIComponent(id)}/save`, 'PATCH', { delta: num })
  }

  const purchaseWishlistItem = (id, recordAsExpense = true) => {
    mutate(`/api/wishlist/${encodeURIComponent(id)}/purchase`, 'POST', { recordAsExpense })
  }

  const deleteWishlistItem = (id) => {
    setData((prev) => ({
      ...prev,
      wishlist: prev.wishlist.filter((w) => w.id !== id),
    }))
    mutate(`/api/wishlist/${encodeURIComponent(id)}`, 'DELETE')
  }

  const setGeminiApiKey = (key) => {
    const trimmed = (key || '').trim()
    setData((prev) => ({ ...prev, geminiApiKey: trimmed }))
    mutate('/api/settings/gemini-key', 'PUT', { geminiApiKey: trimmed })
  }

  const resetAllData = (withSample = false) => {
    mutate('/api/reset', 'POST', { withSample })
  }

  const metrics = useMemo(() => {
    const extraIncomeTotal = data.extraIncomes.reduce((s, i) => s + (Number(i.amount) || 0), 0)
    const totalIncome = (Number(data.initialBalance) || 0) + extraIncomeTotal
    const totalSpent = data.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)
    const remainingBalance = totalIncome - totalSpent
    const spentRatio = totalIncome > 0 ? Math.min(100, (totalSpent / totalIncome) * 100) : 0

    const activeWishlist = data.wishlist.filter((w) => !w.purchased)
    const purchasedWishlist = data.wishlist.filter((w) => w.purchased)
    const totalWishlistTarget = activeWishlist.reduce((s, w) => s + (Number(w.targetPrice) || 0), 0)
    const totalWishlistSaved = activeWishlist.reduce((s, w) => s + (Number(w.savedAmount) || 0), 0)
    const totalWishlistRemaining = activeWishlist.reduce(
      (s, w) => s + Math.max(0, (Number(w.targetPrice) || 0) - (Number(w.savedAmount) || 0)),
      0
    )

    const catMap = {}
    for (const exp of data.expenses) {
      catMap[exp.category] = (catMap[exp.category] || 0) + (Number(exp.amount) || 0)
    }
    const categoryBreakdown = EXPENSE_CATEGORIES.map((cat) => {
      const total = catMap[cat.id] || 0
      return {
        ...cat,
        total,
        percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
      }
    })
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)

    return {
      extraIncomeTotal,
      totalIncome,
      totalSpent,
      remainingBalance,
      spentRatio,
      activeWishlist,
      purchasedWishlist,
      totalWishlistTarget,
      totalWishlistSaved,
      totalWishlistRemaining,
      categoryBreakdown,
    }
  }, [data])

  return {
    data,
    metrics,
    dbStatus,
    setInitialBalance,
    addExtraIncome,
    deleteExtraIncome,
    addExpense,
    deleteExpense,
    addWishlistItem,
    addSavingsToWishlist,
    purchaseWishlistItem,
    deleteWishlistItem,
    setGeminiApiKey,
    resetAllData,
  }
}
