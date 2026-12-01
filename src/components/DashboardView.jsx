import {
  Wallet,
  TrendingDown,
  Target,
  Sparkles,
  Plus,
  ArrowRight,
  Pencil,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react'
import { formatCurrency, formatDateThai } from '../utils/format'
import { getCategoryById } from '../data/categories'
import { CategoryIcon } from './CategoryIcon'
import { analyzeFinances } from '../utils/aiAdvisor'

function DonutChart({ breakdown, totalSpent }) {
  const size = 168
  const strokeWidth = 22
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  let cumulativePercent = 0

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        {breakdown.map((item) => {
          const percent = item.percentage / 100
          const dashArray = `${percent * circumference} ${circumference}`
          const dashOffset = -cumulativePercent * circumference
          cumulativePercent += percent
          return (
            <circle
              key={item.id}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
              className="transition-all duration-500"
            />
          )
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-[11px] font-medium text-slate-400">จ่ายไปแล้ว</span>
        <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
          {formatCurrency(totalSpent)}
        </span>
      </div>
    </div>
  )
}

export function DashboardView({
  data,
  metrics,
  onOpenBalanceModal,
  onNavigate,
  onQuickSaveWishlist,
}) {
  const analysis = analyzeFinances(data, metrics)
  const isNegative = metrics.remainingBalance < 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Balance Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 shadow-xl shadow-slate-900/10">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-20 w-56 h-56 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              ยอดเงินคงเหลือปัจจุบัน
            </div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h1
                className={`text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
                  isNegative ? 'text-rose-300' : 'text-white'
                }`}
              >
                {formatCurrency(metrics.remainingBalance)}
              </h1>
              <button
                onClick={onOpenBalanceModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                แก้เงินตั้งต้น
              </button>
            </div>
            <p className="text-sm text-slate-300">
              จากเงินตั้งต้น + รายรับรวม{' '}
              <span className="font-semibold text-white tabular-nums">
                {formatCurrency(metrics.totalIncome)}
              </span>{' '}
              • ใช้ไปแล้ว{' '}
              <span className="font-semibold text-amber-300 tabular-nums">
                {metrics.spentRatio.toFixed(0)}%
              </span>
            </p>

            {/* Budget usage bar */}
            <div className="pt-2 max-w-md">
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    metrics.spentRatio >= 85
                      ? 'bg-rose-400'
                      : metrics.spentRatio >= 60
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, metrics.spentRatio)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate('expenses')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              บันทึกรายจ่าย
            </button>
            <button
              onClick={() => onNavigate('wishlist')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              <Target className="w-4 h-4 text-emerald-300" />
              เพิ่มของที่จะซื้อ
            </button>
            <button
              onClick={() => onNavigate('advisor')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              ปรึกษา AI ฟรี
            </button>
          </div>
        </div>
      </div>

      {/* 3 Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={onOpenBalanceModal}
          className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">เงินตั้งต้น & รายรับ</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-3">
            {formatCurrency(metrics.totalIncome)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            ตั้งต้น {formatCurrency(data.initialBalance)}
            {metrics.extraIncomeTotal > 0 && (
              <span className="text-emerald-600 font-medium">
                {' '}
                + เสริม {formatCurrency(metrics.extraIncomeTotal)}
              </span>
            )}
          </p>
        </div>

        <div
          onClick={() => onNavigate('expenses')}
          className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-rose-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">รายจ่ายทั้งหมด</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-3">
            {formatCurrency(metrics.totalSpent)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            ทั้งหมด {data.expenses.length} รายการ
          </p>
        </div>

        <div
          onClick={() => onNavigate('wishlist')}
          className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-violet-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">ต้องเก็บเพิ่มอีก (เป้าหมาย)</span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-violet-700 tabular-nums mt-3">
            {formatCurrency(metrics.totalWishlistRemaining)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {metrics.activeWishlist.length} รายการที่อยากซื้อ (เก็บแล้ว{' '}
            {formatCurrency(metrics.totalWishlistSaved)})
          </p>
        </div>
      </div>

      {/* Charts + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spending Breakdown */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">สัดส่วนรายจ่ายตามหมวด</h2>
              <p className="text-xs text-slate-500">ดูว่าเงินของคุณหมดไปกับอะไรมากที่สุด</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
            >
              ดูทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {metrics.categoryBreakdown.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              ยังไม่มีรายการใช้จ่าย ลองเพิ่มรายจ่ายแรกของคุณได้เลย
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <DonutChart
                breakdown={metrics.categoryBreakdown}
                totalSpent={metrics.totalSpent}
              />
              <div className="flex-1 w-full space-y-3">
                {metrics.categoryBreakdown.slice(0, 5).map((cat) => (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate">{cat.label}</span>
                      </div>
                      <div className="flex items-center gap-2 tabular-nums shrink-0">
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(cat.total)}
                        </span>
                        <span className="text-slate-400 w-9 text-right">
                          {cat.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${cat.percentage}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* AI Financial Health & Insights */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">AI วิเคราะห์สุขภาพการเงิน</h2>
                  <p className="text-xs text-slate-500">อัปเดตอัตโนมัติแบบเรียลไทม์ • ฟรี 100%</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-emerald-600 tabular-nums">
                  {analysis.score}
                </span>
                <span className="text-xs text-slate-400">/100</span>
                <p className="text-[11px] font-semibold text-emerald-700">{analysis.grade}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {analysis.insights.slice(0, 3).map((ins, idx) => {
                const styleMap = {
                  danger: 'bg-rose-50/80 border-rose-200/70 text-rose-900',
                  warning: 'bg-amber-50/80 border-amber-200/70 text-amber-900',
                  success: 'bg-emerald-50/80 border-emerald-200/70 text-emerald-900',
                  info: 'bg-slate-50 border-slate-200/70 text-slate-800',
                }
                const Icon =
                  ins.type === 'danger' || ins.type === 'warning'
                    ? AlertTriangle
                    : ins.type === 'success'
                    ? CheckCircle2
                    : Info
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex gap-2.5 ${
                      styleMap[ins.type] || styleMap.info
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
                    <div>
                      <p className="font-semibold">{ins.title}</p>
                      <p className="opacity-85 mt-0.5">{ins.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <button
            onClick={() => onNavigate('advisor')}
            className="mt-4 w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            คุยกับ AI ที่ปรึกษาการเงินเพิ่มเติม
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Row: Wishlist Progress + Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Wishlist Goals */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">ของที่อยากซื้อ & เก็บอีกเท่าไร</h2>
              <p className="text-xs text-slate-500">ติดตามความคืบหน้าเป้าหมายของคุณ</p>
            </div>
            <button
              onClick={() => onNavigate('wishlist')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
            >
              จัดการเป้าหมาย <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {metrics.activeWishlist.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              ยังไม่มีรายการที่อยากซื้อ กดเพิ่มเป้าหมายได้เลย!
            </div>
          ) : (
            <div className="space-y-3.5">
              {metrics.activeWishlist.slice(0, 3).map((item) => {
                const remaining = Math.max(0, item.targetPrice - item.savedAmount)
                const pct = Math.min(100, Math.round((item.savedAmount / item.targetPrice) * 100))
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                          เก็บแล้ว {formatCurrency(item.savedAmount)} /{' '}
                          {formatCurrency(item.targetPrice)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 tabular-nums">
                          {remaining === 0 ? 'ครบแล้ว!' : `อีก ${formatCurrency(remaining)}`}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[11px] font-medium text-slate-400">{pct}% สำเร็จ</span>
                      {remaining > 0 && (
                        <button
                          onClick={() => onQuickSaveWishlist(item.id, Math.min(500, remaining))}
                          className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer tabular-nums"
                        >
                          + ออมเพิ่ม {formatCurrency(Math.min(500, remaining))}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">รายจ่ายล่าสุด</h2>
              <p className="text-xs text-slate-500">รายการที่จ่ายไปล่าสุดของคุณ</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
            >
              ดูทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {data.expenses.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              ยังไม่มีประวัติการใช้จ่าย
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.expenses.slice(0, 5).map((exp) => {
                const cat = getCategoryById(exp.category)
                return (
                  <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${cat.bgClass}`}
                      >
                        <CategoryIcon name={cat.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{exp.title}</p>
                        <p className="text-xs text-slate-400">
                          {cat.label} • {formatDateThai(exp.date)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-rose-600 tabular-nums shrink-0">
                      -{formatCurrency(exp.amount)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
