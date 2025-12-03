"use client"

import { LucideIcon } from "lucide-react"

export type StatCardVariant = "green" | "gold" | "red" | "green-bright"

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  variant?: StatCardVariant
}

const variantStyles: Record<StatCardVariant, { background: string; color: string; iconBg: string }> = {
  green: {
    background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)',
    color: '#F8FAFC',
    iconBg: 'rgba(255, 255, 255, 0.2)'
  },
  "green-bright": {
    background: 'linear-gradient(135deg, #136E4B 0%, #10B981 100%)',
    color: '#F8FAFC',
    iconBg: 'rgba(255, 255, 255, 0.2)'
  },
  gold: {
    background: 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)',
    color: '#0B0F12',
    iconBg: 'rgba(11, 15, 18, 0.2)'
  },
  red: {
    background: 'linear-gradient(135deg, #8A1A1A 0%, #B21C1C 100%)',
    color: '#F8FAFC',
    iconBg: 'rgba(255, 255, 255, 0.2)'
  }
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "green"
}: StatCardProps) {
  const styles = variantStyles[variant]

  return (
    <div 
      className="rounded-xl p-6 shadow-lg" 
      style={{ background: styles.background, color: styles.color }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm" style={{ opacity: 0.9 }}>{title}</p>
          <p className="text-3xl font-bold">{value}</p>
          {description && (
            <p className="text-xs mt-1" style={{ opacity: 0.75 }}>{description}</p>
          )}
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: styles.iconBg }}>
          <Icon className="w-8 h-8" />
        </div>
      </div>
    </div>
  )
}

