import { useState, useEffect } from 'react'
import { X, Wallet, Plus, Trash2, RotateCcw, Sparkles } from 'lucide-react'
import { formatCurrency, formatDateThai, getTodayISO } from '../utils/format'

export function BalanceModal({
  isOpen,
  onClose,
  initialBalance,
  extraIncomes,
  onUpdateInitialBalance,
  onAddExtraIncome,
  onDeleteExtraIncome,
  onResetAll,
}) {
  const [balanceInput, setBalanceInput] = useState(String(initialBalance))
  const [incTitle, setIncTitle] = useState('')
  const [incAmount, setIncAmount] = useState('')
  const [incDate, setIncDate] = useState(getTodayISO())

  useEffect(() => {
    if (isOpen) {
      setBalanceInput(String(initialBalance))
    }
  }, [isOpen, initialBalance])

  if (!isOpen) return null

  const handleSaveInitial = (e) => {
    e.preventDefault()
    onUpdateInitialBalance(Number(balanceInput) || 0)
    onClose()
  }

  const handleAddIncome = (e) => {
    e.preventDefault()
    if (!incTitle.trim() || !incAmount || Number(incAmount) <= 0) return
    onAddExtraIncome({
      title: incTitle,
      amount: Number(incAmount),
      date: incDate,
    })
    setIncTitle('')
    setIncAmount('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">จัดการเงินตั้งต้น & รายรับ</h2>
              <p className="text-xs text-slate-500">กำหนดงบประมาณเริ่มต้นและรายรับเพิ่มเติมของคุณ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Initial balance */}
          <form onSubmit={handleSaveInitial} className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              เงินตั้งต้น (บาท)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                  ฿
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  placeholder="เช่น 25000"
                  className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-lg font-semibold tabular-nums transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm shadow-emerald-600/20 transition-all cursor-pointer shrink-0"
              >
                บันทึก
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {[10000, 15000, 25000, 50000].map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => setBalanceInput(String(preset))}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 transition-colors cursor-pointer tabular-nums"
                >
                  {formatCurrency(preset)}
                </button>
              ))}
            </div>
          </form>

          <hr className="border-slate-100" />

          {/* Add Extra Income */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">เพิ่มรายรับเสริม (ถ้ามี)</h3>
            <form onSubmit={handleAddIncome} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={incTitle}
                onChange={(e) => setIncTitle(e.target.value)}
                placeholder="เช่น โบนัส, ขายของ, ฟรีแลนซ์"
                className="sm:col-span-6 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 outline-none text-sm"
              />
              <input
                type="number"
                min="1"
                value={incAmount}
                onChange={(e) => setIncAmount(e.target.value)}
                placeholder="จำนวนเงิน (฿)"
                className="sm:col-span-4 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 outline-none text-sm tabular-nums"
              />
              <button
                type="submit"
                className="sm:col-span-2 flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่ม</span>
              </button>
            </form>

            {extraIncomes.length > 0 && (
              <div className="space-y-2 pt-2">
                {extraIncomes.map((inc) => (
                  <div
                    key={inc.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">{inc.title}</p>
                      <p className="text-xs text-slate-400">{formatDateThai(inc.date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-emerald-600 tabular-nums">
                        +{formatCurrency(inc.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExtraIncome(inc.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Reset options */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onResetAll(true)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              โหลดข้อมูลตัวอย่าง
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAll(false)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ล้างข้อมูลทั้งหมดเริ่มใหม่ (฿0)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
