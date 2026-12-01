import {
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Gamepad2,
  HeartPulse,
  MoreHorizontal,
} from 'lucide-react'

const ICONS = {
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Gamepad2,
  HeartPulse,
  MoreHorizontal,
}

export function CategoryIcon({ name, className = 'w-4 h-4' }) {
  const Icon = ICONS[name] || MoreHorizontal
  return <Icon className={className} />
}
