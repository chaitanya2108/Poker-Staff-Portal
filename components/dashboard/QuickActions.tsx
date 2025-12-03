"use client"

import { Button } from "@/components/ui/button"
import { LucideIcon } from "lucide-react"

export type ActionButtonVariant = "green" | "gold"

interface ActionButton {
  label: string
  icon: LucideIcon
  onClick?: () => void
  variant?: ActionButtonVariant
}

interface QuickActionsProps {
  title?: string
  actions: ActionButton[]
  columns?: 2 | 3 | 4 | 5 | 6
}

const variantStyles: Record<ActionButtonVariant, { 
  background: string
  hoverBackground: string
  color: string
}> = {
  green: {
    background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)',
    hoverBackground: 'linear-gradient(135deg, #136E4B 0%, #10B981 100%)',
    color: '#D4AA5A'
  },
  gold: {
    background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)',
    hoverBackground: 'linear-gradient(135deg, #E5B96A 0%, #D4AA5A 100%)',
    color: '#0B0F12'
  }
}

export function QuickActions({ 
  title = "Quick Actions", 
  actions, 
  columns = 5 
}: QuickActionsProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
    5: "md:grid-cols-3 lg:grid-cols-5",
    6: "md:grid-cols-3 lg:grid-cols-6"
  }

  return (
    <div 
      className="rounded-xl p-6 shadow-lg" 
      style={{ 
        background: 'linear-gradient(135deg, #13161B 0%, #0B0F12 100%)', 
        borderColor: '#2A2A2A', 
        borderWidth: '2px' 
      }}
    >
      {title && (
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#F8FAFC' }}>
          {title}
        </h3>
      )}
      <div className={`grid grid-cols-2 ${gridCols[columns]} gap-4`}>
        {actions.map((action, index) => {
          const Icon = action.icon
          const variant = action.variant || (index % 2 === 0 ? "green" : "gold")
          const styles = variantStyles[variant]

          return (
            <Button
              key={index}
              className="p-3 h-auto flex flex-col items-center justify-center space-y-1 transition-all duration-300 cursor-pointer"
              style={{ background: styles.background, color: styles.color, cursor: 'pointer' }}
              onMouseEnter={(e) => { 
                e.currentTarget.style.background = styles.hoverBackground 
              }}
              onMouseLeave={(e) => { 
                e.currentTarget.style.background = styles.background 
              }}
              onClick={action.onClick}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{action.label}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}

