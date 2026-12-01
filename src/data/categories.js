export const EXPENSE_CATEGORIES = [
  {
    id: 'food',
    label: 'อาหารและเครื่องดื่ม',
    color: '#f97316',
    bgClass: 'bg-orange-50 text-orange-600 border-orange-200',
    dotClass: 'bg-orange-500',
    icon: 'Utensils',
  },
  {
    id: 'transport',
    label: 'เดินทาง / น้ำมัน',
    color: '#3b82f6',
    bgClass: 'bg-blue-50 text-blue-600 border-blue-200',
    dotClass: 'bg-blue-500',
    icon: 'Car',
  },
  {
    id: 'shopping',
    label: 'ช้อปปิ้ง / ของใช้',
    color: '#ec4899',
    bgClass: 'bg-pink-50 text-pink-600 border-pink-200',
    dotClass: 'bg-pink-500',
    icon: 'ShoppingBag',
  },
  {
    id: 'bills',
    label: 'บิล / ค่าน้ำค่าไฟ / เน็ต',
    color: '#8b5cf6',
    bgClass: 'bg-violet-50 text-violet-600 border-violet-200',
    dotClass: 'bg-violet-500',
    icon: 'Zap',
  },
  {
    id: 'entertainment',
    label: 'บันเทิง / ท่องเที่ยว',
    color: '#06b6d4',
    bgClass: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    dotClass: 'bg-cyan-500',
    icon: 'Gamepad2',
  },
  {
    id: 'health',
    label: 'สุขภาพ / ฟิตเนส',
    color: '#10b981',
    bgClass: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    dotClass: 'bg-emerald-500',
    icon: 'HeartPulse',
  },
  {
    id: 'other',
    label: 'อื่นๆ',
    color: '#64748b',
    bgClass: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-500',
    icon: 'MoreHorizontal',
  },
]

export const PRIORITY_LEVELS = [
  {
    id: 'high',
    label: 'จำเป็นมาก',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    id: 'medium',
    label: 'อยากได้',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    id: 'low',
    label: 'ค่อยๆ เก็บ',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
]

export function getCategoryById(id) {
  return EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
}

export function getPriorityById(id) {
  return PRIORITY_LEVELS.find((p) => p.id === id) || PRIORITY_LEVELS[1]
}
