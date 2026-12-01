import { useState } from 'react'
import {
  Target,
  Plus,
  CheckCircle2,
  Trash2,
  ShoppingCart,
  PiggyBank,
  Sparkles,
} from 'lucide-react'
import { PRIORITY_LEVELS, getPriorityById } from '../data/categories'
import { formatCurrency } from '../utils/format'

export function WishlistView({
  activeWishlist,
  purchasedWishlist,
  totalWishlistTarget,
  totalWishlistSaved,
  totalWishlistRemaining,
  remainingBalance,
  onAddWishlistItem,
  onAddSavings,
  onPurchaseItem,
  onDeleteItem,
}) {
  const [title, setTitle] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [savedAmount, setSavedAmount] = useState('')
  const [priority, setPriority] = useState('medium')
  const [note, setNote] = useState('')
  const [customSaveMap, setCustomSaveMap] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !targetPrice || Number(targetPrice) <= 0) return
    onAddWishlistItem({
      title,
      targetPrice: Number(targetPrice),
      savedAmount: Number(savedAmount) || 0,
      priority,
      note,
    })
    setTitle('')
    setTargetPrice('')
    setSavedAmount('')
    setNote('')
  }

  const handleCustomSave = (id) => {
    const val = Number(customSaveMap[id])
    if (!val || val <= 0) return
    onAddSavings(id, val)
    setCustomSaveMap((prev) => ({ ...prev, [id]: '' }))
  }

  const overallPct =
    totalWishlistTarget > 0
      ? Math.min(100, Math.round((totalWishlistSaved / totalWishlistTarget) * 100))
      : 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ของที่จะซื้อ & เป้าหมายการออม</h1>
        <p className="text-sm text-slate-500">
          จดรายการของที่อยากซื้อ พร้อมคำนวณให้ทันทีว่าต้องเก็บเงินเพิ่มอีกเท่าไร
        </p>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">มูลค่าเป้าหมายทั้งหมด</span>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-2">
            {formatCurrency(totalWishlistTarget)}
          </p>
          <p className="text-xs text-slate-400 mt-1">{activeWishlist.length} รายการที่กำลังเก็บเงิน</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">เก็บเงินได้แล้ว</span>
          <p className="text-2xl font-bold text-emerald-600 tabular-nums mt-2">
            {formatCurrency(totalWishlistSaved)}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-emerald-700 tabular-nums">{overallPct}%</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white rounded-2xl p-5 shadow-md shadow-violet-600/15">
          <span className="text-xs font-semibold text-violet-100">ต้องเก็บเพิ่มอีกทั้งหมด</span>
          <p className="text-3xl font-bold tabular-nums mt-1.5">
            {formatCurrency(totalWishlistRemaining)}
          </p>
          <p className="text-xs text-violet-200 mt-1">
            {totalWishlistRemaining > 0
              ? `หากเก็บวันละ ${formatCurrency(Math.ceil(totalWishlistRemaining / 60))} จะครบใน ~2 เดือน`
              : 'ยินดีด้วย! คุณเก็บครบทุกเป้าหมายแล้ว'}
          </p>
        </div>
      </div>

      {/* Add New Wishlist Item */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5"
      >
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </span>
          เพิ่มของที่อยากซื้อ / เป้าหมายใหม่
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              อยากซื้ออะไร / เป้าหมายชื่ออะไร?
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น iPad Air, รองเท้าวิ่ง, เงินสำรองฉุกเฉิน"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              ราคาเป้าหมาย (บาท)
            </label>
            <input
              type="number"
              required
              min="1"
              step="any"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="เช่น 15000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none text-sm font-semibold tabular-nums"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              เก็บไว้แล้วตอนนี้ (บาท)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={savedAmount}
              onChange={(e) => setSavedAmount(e.target.value)}
              placeholder="0 (ถ้ายังไม่ได้เริ่มเก็บ)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none text-sm font-semibold tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 mr-1">ความสำคัญ:</span>
            {PRIORITY_LEVELS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPriority(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  priority === p.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex-1 sm:max-w-xs">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="หมายเหตุสั้นๆ (ไม่บังคับ)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-violet-500 outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm shadow-sm shadow-violet-600/20 transition-all cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            เพิ่มเป้าหมาย
          </button>
        </div>
      </form>

      {/* Active Wishlist Grid */}
      {activeWishlist.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-500 flex items-center justify-center mx-auto">
            <PiggyBank className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700">ยังไม่มีรายการที่อยากซื้อ</p>
          <p className="text-xs text-slate-400">
            ลองเพิ่มของที่อยากได้ด้านบน แล้วระบบจะช่วยคำนวณยอดที่ต้องเก็บเพิ่มให้ทันที
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeWishlist.map((item) => {
            const needMore = Math.max(0, item.targetPrice - item.savedAmount)
            const pct = Math.min(100, Math.round((item.savedAmount / item.targetPrice) * 100))
            const prio = getPriorityById(item.priority)
            const canBuyWithBalance = remainingBalance >= item.targetPrice
            const daily30 = Math.ceil(needMore / 30)

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${prio.badgeClass}`}
                        >
                          {prio.label}
                        </span>
                      </div>
                      {item.note && <p className="text-xs text-slate-500 mt-1">{item.note}</p>}
                    </div>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      title="ลบเป้าหมาย"
                      className="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Numbers */}
                  <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                    <div>
                      <p className="text-[11px] text-slate-400">ราคาเป้าหมาย</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                        {formatCurrency(item.targetPrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">เก็บได้แล้ว</p>
                      <p className="text-sm font-bold text-emerald-600 tabular-nums mt-0.5">
                        {formatCurrency(item.savedAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">ต้องเก็บอีก</p>
                      <p className="text-sm font-bold text-violet-700 tabular-nums mt-0.5">
                        {formatCurrency(needMore)}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">ความคืบหน้า {pct}%</span>
                      {needMore > 0 ? (
                        <span className="text-slate-400 tabular-nums">
                          เก็บวันละ {formatCurrency(daily30)} ครบใน 30 วัน
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> เก็บครบแล้ว!
                        </span>
                      )}
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          needMore === 0
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-violet-500 to-emerald-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  {needMore > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[100, 500, 1000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => onAddSavings(item.id, amt)}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer tabular-nums"
                        >
                          +฿{amt.toLocaleString()}
                        </button>
                      ))}
                      <div className="flex items-center gap-1 ml-auto">
                        <input
                          type="number"
                          min="1"
                          placeholder="ระบุเอง"
                          value={customSaveMap[item.id] || ''}
                          onChange={(e) =>
                            setCustomSaveMap((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs tabular-nums outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleCustomSave(item.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                        >
                          ออม
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      {canBuyWithBalance
                        ? '✅ ยอดเงินคงเหลือเพียงพอซื้อได้'
                        : '💡 แนะนำทยอยเก็บเพิ่มก่อนซื้อ'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPurchaseItem(item.id, true)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        needMore === 0
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      ซื้อแล้ว (ลงรายจ่าย)
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Purchased Archive */}
      {purchasedWishlist.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            เป้าหมายที่ทำสำเร็จแล้ว ({purchasedWishlist.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {purchasedWishlist.map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-sm font-medium text-slate-600 line-through">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-500 tabular-nums">
                    {formatCurrency(item.targetPrice)}
                  </span>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
