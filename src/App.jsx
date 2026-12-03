import { useState } from 'react'
import {
  LayoutDashboard,
  Receipt,
  Target,
  Sparkles,
  Wallet,
  TrendingUp,
  Database,
} from 'lucide-react'
import { useFinanceStore } from './hooks/useFinanceStore'
import { DashboardView } from './components/DashboardView'
import { ExpensesView } from './components/ExpensesView'
import { WishlistView } from './components/WishlistView'
import { AIAdvisorView } from './components/AIAdvisorView'
import { BalanceModal } from './components/BalanceModal'
import { formatCurrency } from './utils/format'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'ภาพรวม', icon: LayoutDashboard },
  { id: 'expenses', label: 'รายจ่าย', icon: Receipt },
  { id: 'wishlist', label: 'อยากซื้อ & ออม', icon: Target },
  { id: 'advisor', label: 'ปรึกษา AI', icon: Sparkles },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false)

  const {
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
  } = useFinanceStore()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-white border-r border-slate-200/80 p-6 justify-between sticky top-0 h-screen">
        <div className="space-y-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 block leading-none">
                FinFlow
              </span>
              <span className="text-[11px] font-medium text-emerald-600">
                บริหารการเงิน + AI ฟรี
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      active
                        ? item.id === 'advisor'
                          ? 'text-emerald-400'
                          : 'text-white'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === 'wishlist' && metrics.activeWishlist.length > 0 && (
                    <span
                      className={`ml-auto text-[11px] px-2 py-0.5 rounded-full tabular-nums ${
                        active ? 'bg-white/15 text-white' : 'bg-violet-100 text-violet-700'
                      }`}
                    >
                      {metrics.activeWishlist.length}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Balance Widget */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">เงินคงเหลือ</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(metrics.remainingBalance)}
          </p>
          <button
            onClick={() => setIsBalanceModalOpen(true)}
            className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            ตั้งค่าเงินตั้งต้น / รายรับ
          </button>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            <span>
              {dbStatus === 'sqlite'
                ? data.storageMode === 'turso'
                  ? 'Turso SQLite (Cloud ถาวร)'
                  : 'SQLite DB เชื่อมต่อแล้ว'
                : dbStatus === 'loading'
                ? 'กำลังโหลดฐานข้อมูล...'
                : 'เชื่อมต่อ SQLite ไม่สำเร็จ'}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-slate-900">FinFlow</span>
        </div>

        <button
          onClick={() => setIsBalanceModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-semibold tabular-nums cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5" />
          {formatCurrency(metrics.remainingBalance)}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              data={data}
              metrics={metrics}
              onOpenBalanceModal={() => setIsBalanceModalOpen(true)}
              onNavigate={setActiveTab}
              onQuickSaveWishlist={addSavingsToWishlist}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesView
              expenses={data.expenses}
              totalSpent={metrics.totalSpent}
              onAddExpense={addExpense}
              onDeleteExpense={deleteExpense}
            />
          )}

          {activeTab === 'wishlist' && (
            <WishlistView
              activeWishlist={metrics.activeWishlist}
              purchasedWishlist={metrics.purchasedWishlist}
              totalWishlistTarget={metrics.totalWishlistTarget}
              totalWishlistSaved={metrics.totalWishlistSaved}
              totalWishlistRemaining={metrics.totalWishlistRemaining}
              remainingBalance={metrics.remainingBalance}
              onAddWishlistItem={addWishlistItem}
              onAddSavings={addSavingsToWishlist}
              onPurchaseItem={purchaseWishlistItem}
              onDeleteItem={deleteWishlistItem}
            />
          )}

          {activeTab === 'advisor' && (
            <AIAdvisorView
              data={data}
              metrics={metrics}
              onSaveGeminiKey={setGeminiApiKey}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-2 grid grid-cols-4 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Initial Balance & Extra Income Modal */}
      <BalanceModal
        isOpen={isBalanceModalOpen}
        onClose={() => setIsBalanceModalOpen(false)}
        initialBalance={data.initialBalance}
        extraIncomes={data.extraIncomes}
        onUpdateInitialBalance={setInitialBalance}
        onAddExtraIncome={addExtraIncome}
        onDeleteExtraIncome={deleteExtraIncome}
        onResetAll={resetAllData}
      />
    </div>
  )
}
