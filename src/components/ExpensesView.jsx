import { useState, useMemo } from 'react'
import { Plus, Search, Trash2, Receipt, Calendar, StickyNote } from 'lucide-react'
import { EXPENSE_CATEGORIES, getCategoryById } from '../data/categories'
import { formatCurrency, formatDateThai, getTodayISO } from '../utils/format'
import { CategoryIcon } from './CategoryIcon'

export function ExpensesView({ expenses, totalSpent, onAddExpense, onDeleteExpense }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')
  const [date, setDate] = useState(getTodayISO())
  const [note, setNote] = useState('')

  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !amount || Number(amount) <= 0) return
    onAddExpense({
      title,
      amount: Number(amount),
      category,
      date,
      note,
    })
    setTitle('')
    setAmount('')
    setNote('')
  }

  const filtered = useMemo(() => {
    return expenses.filter((exp) => {
      const matchCat = filterCat === 'all' || exp.category === filterCat
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        exp.title.toLowerCase().includes(q) ||
        (exp.note && exp.note.toLowerCase().includes(q))
      return matchCat && matchSearch
    })
  }, [expenses, filterCat, search])

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [filtered]
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">บันทึกรายจ่าย</h1>
          <p className="text-sm text-slate-500">จดบันทึกว่าคุณจ่ายอะไรไปบ้างในแต่ละวัน</p>
        </div>
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200/70">
          <Receipt className="w-5 h-5 text-rose-600" />
          <div>
            <p className="text-[11px] font-medium text-rose-600">รายจ่ายรวมทั้งหมด</p>
            <p className="text-lg font-bold text-rose-700 tabular-nums">
              {formatCurrency(totalSpent)}
            </p>
          </div>
        </div>
      </div>

      {/* Add Expense Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5"
      >
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </span>
          เพิ่มรายจ่ายใหม่
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              จ่ายค่าอะไร?
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น กาแฟเย็น, ค่ารถไฟฟ้า, ซื้อเสื้อ"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm transition-all"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              จำนวนเงิน (บาท)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                ฿
              </span>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm font-semibold tabular-nums transition-all"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              วันที่จ่าย
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm transition-all"
              />
            </div>
          </div>
        </div>

        {/* Category selector pills */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">หมวดหมู่</label>
          <div className="flex flex-wrap gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const active = category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              บันทึกเพิ่มเติม (ไม่บังคับ)
            </label>
            <div className="relative">
              <StickyNote className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="รายละเอียดเพิ่มเติม..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm transition-all"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm shadow-emerald-600/20 transition-all cursor-pointer inline-flex items-center justify-center gap-2 shrink-0 h-[42px]"
          >
            <Plus className="w-4 h-4" />
            บันทึกรายจ่าย
          </button>
        </div>
      </form>

      {/* Filter & List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหารายการที่จ่าย..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none text-sm"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setFilterCat('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                filterCat === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด ({expenses.length})
            </button>
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCat(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  filterCat === cat.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Receipt className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-600">ไม่พบรายการรายจ่าย</p>
            <p className="text-xs text-slate-400">ลองเพิ่มรายจ่ายใหม่ด้านบน หรือเปลี่ยนตัวกรอง</p>
          </div>
        ) : (
          <>
            <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
              <span>แสดง {filtered.length} รายการ</span>
              <span className="font-semibold text-slate-700 tabular-nums">
                รวมในตัวกรอง: {formatCurrency(filteredTotal)}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {filtered.map((exp) => {
                const cat = getCategoryById(exp.category)
                return (
                  <div
                    key={exp.id}
                    className="py-3.5 flex items-center justify-between gap-4 group hover:bg-slate-50/70 -mx-3 px-3 rounded-2xl transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${cat.bgClass}`}
                      >
                        <CategoryIcon name={cat.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{exp.title}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 mt-0.5">
                          <span className="font-medium text-slate-500">{cat.label}</span>
                          <span>•</span>
                          <span>{formatDateThai(exp.date)}</span>
                          {exp.note && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[200px] text-slate-500">
                                {exp.note}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-base font-bold text-rose-600 tabular-nums">
                        -{formatCurrency(exp.amount)}
                      </span>
                      <button
                        onClick={() => onDeleteExpense(exp.id)}
                        title="ลบรายการ"
                        className="p-2 rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
