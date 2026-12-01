import { useState, useRef, useEffect } from 'react'
import {
  Sparkles,
  Send,
  Settings2,
  Bot,
  User,
  KeyRound,
  Check,
  X,
  ShieldCheck,
} from 'lucide-react'
import { askFinancialAdvisor } from '../utils/aiAdvisor'
import { formatCurrency } from '../utils/format'

const QUICK_PROMPTS = [
  'วิเคราะห์สุขภาพการเงินของฉันตอนนี้หน่อย',
  'ควรซื้อของที่อยากได้ชิ้นไหนก่อนดี ต้องเก็บวันละเท่าไร?',
  'ช่วยจัดสรรเงินตามกฎ 50/30/20 ให้หน่อย',
  'ช่วยดูหน่อยว่าลดรายจ่ายตรงไหนได้บ้าง?',
]

function renderFormattedText(text) {
  // Simple safe renderer for **bold** and line breaks
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g)
    return (
      <p key={lineIdx} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={partIdx} className="font-semibold text-slate-900">
                {part.slice(2, -2)}
              </strong>
            )
          }
          return <span key={partIdx}>{part}</span>
        })}
      </p>
    )
  })
}

export function AIAdvisorView({ data, metrics, onSaveGeminiKey }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        `สวัสดีครับ! ผมคือ **FinFlow AI** ที่ปรึกษาการเงินส่วนตัวของคุณ 💸\n\n` +
        `ตอนนี้คุณมีเงินคงเหลือ **${formatCurrency(metrics.remainingBalance)}** และมีเป้าหมายที่ต้องเก็บเพิ่มอีก **${formatCurrency(metrics.totalWishlistRemaining)}**\n\n` +
        `คุณสามารถกดเลือกคำถามด่วนด้านล่าง หรือพิมพ์ปรึกษาเรื่องการเงิน การออม และของที่อยากซื้อได้เลยครับ **(ใช้งานฟรี 100%)**`,
      source: data.geminiApiKey ? 'gemini' : 'local',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [apiKeyDraft, setApiKeyDraft] = useState(data.geminiApiKey || '')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim()
    if (!trimmed || loading) return

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setLoading(true)

    const res = await askFinancialAdvisor(trimmed, data, metrics, nextHistory)
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.text,
        source: res.source,
      },
    ])
    setLoading(false)
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    sendMessage()
  }

  const handleSaveKey = (e) => {
    e.preventDefault()
    onSaveGeminiKey(apiKeyDraft)
    setShowSettings(false)
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">AI ที่ปรึกษาการเงิน</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
              {data.geminiApiKey ? 'Gemini AI (Free Tier)' : 'ฟรี 100% ในเครื่อง'}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            วิเคราะห์จากตัวเลขจริงของคุณ ทั้งเงินตั้งต้น รายจ่าย และเป้าหมายที่อยากซื้อ
          </p>
        </div>

        <button
          onClick={() => {
            setApiKeyDraft(data.geminiApiKey || '')
            setShowSettings((s) => !s)
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Settings2 className="w-4 h-4 text-slate-500" />
          ตั้งค่า Gemini API (ไม่บังคับ)
        </button>
      </div>

      {/* Optional Gemini Free API Key Panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveKey}
          className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-sm space-y-3 animate-fade-in"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  เชื่อมต่อ Google Gemini API ฟรี (ไม่บังคับ)
                </h3>
                <p className="text-xs text-slate-500">
                  หากไม่กรอก ระบบจะใช้ Smart Local AI ฟรี 100% ทำงานได้ทันทีโดยไม่ต้องสมัครอะไรเลย
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
              placeholder="วาง Gemini API Key ฟรีจาก aistudio.google.com (หรือเว้นว่างเพื่อใช้โหมดฟรีในเครื่อง)"
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              บันทึก
            </button>
          </div>
          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            ข้อมูลและ API Key ของคุณเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น ไม่มีการส่งไปเก็บที่เซิร์ฟเวอร์อื่น
          </p>
        </form>
      )}

      {/* Live Financial Context Pills */}
      <div className="flex flex-wrap gap-2">
        <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-600 tabular-nums">
          คงเหลือ:{' '}
          <strong className="text-slate-900">{formatCurrency(metrics.remainingBalance)}</strong>
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-600 tabular-nums">
          จ่ายไปแล้ว:{' '}
          <strong className="text-rose-600">{formatCurrency(metrics.totalSpent)}</strong>
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-600 tabular-nums">
          ต้องเก็บเพิ่ม:{' '}
          <strong className="text-violet-700">{formatCurrency(metrics.totalWishlistRemaining)}</strong>
        </span>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col h-[540px] overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user'
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm space-y-1 ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-sm'
                      : 'bg-slate-50 border border-slate-200/70 text-slate-700 rounded-tl-sm'
                  }`}
                >
                  {isUser ? (
                    <p className="leading-relaxed">{msg.text}</p>
                  ) : (
                    renderFormattedText(msg.text)
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            )
          })}

          {loading && (
            <div className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.2s]" />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.1s]" />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick prompts + Input */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(q)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-xs font-medium text-slate-700 hover:text-emerald-800 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3 text-emerald-500" />
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="พิมพ์คำถามปรึกษาเรื่องการเงิน เช่น ซื้ออะไรก่อนดี? ต้องเก็บวันละเท่าไร?"
              className="flex-1 px-4 py-3 rounded-2xl bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-sm transition-all cursor-pointer inline-flex items-center gap-2 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">ส่ง</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
